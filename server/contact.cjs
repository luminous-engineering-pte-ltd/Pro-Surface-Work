const nodemailer = require('nodemailer');
const RECIPIENT = 'support@prosurfaceworks.com';
const fields = {
  name: ['Full Name', 120], email: ['Email Address', 254],
  phone: ['Phone / WhatsApp', 60], property: ['Property Type', 100],
  surface: ['Surface Type', 200], service: ['Service Required', 200],
  area: ['Approximate Floor / Surface Area', 100], date: ['Preferred Date', 10],
  message: ['Message', 5000],
};
const emailPattern = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,}$/;

function smtpConfig(env) {
  const port = Number(env.SMTP_PORT);
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS ||
      ![465, 587].includes(port) || !emailPattern.test(env.SMTP_FROM || '') ||
      !env.SMTP_FROM.toLowerCase().endsWith('@prosurfaceworks.com')) {
    throw new Error('SMTP configuration unavailable');
  }
  return {
    host: env.SMTP_HOST, port, secure: port === 465, requireTLS: true,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    tls: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 15000,
    disableFileAccess: true, disableUrlAccess: true,
  };
}

function createHandler({ env = process.env, createTransport = nodemailer.createTransport, logger = console } = {}) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const reply = (status, body) => res.status(status).json(body);
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return reply(405, { ok: false, message: 'Please submit the contact form.' });
    }
    const origin = req.headers.origin;
    if (origin && !['https://www.prosurfaceworks.com', 'https://prosurfaceworks.com'].includes(origin)) {
      return reply(403, { ok: false, message: 'Please submit from our contact page.' });
    }
    const type = (req.headers['content-type'] || '').split(';')[0].trim();
    if (!['application/json', 'application/x-www-form-urlencoded'].includes(type)) {
      return reply(415, { ok: false, message: 'Unsupported form submission.' });
    }
    let body = req.body;
    try {
      if (Number(req.headers['content-length']) > 20000 || Buffer.byteLength(JSON.stringify(body) || '') > 20000) {
        return reply(413, { ok: false, message: 'Your enquiry is too long. Please shorten it.' });
      }
      if (typeof body === 'string') body = type === 'application/json' ? JSON.parse(body) : Object.fromEntries(new URLSearchParams(body));
      if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error();
      if (body.website) throw new Error();
      const values = {};
      for (const [key, [, limit]] of Object.entries(fields)) {
        const value = body[key] ?? '';
        if (typeof value !== 'string' || value.length > limit || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value)) throw new Error();
        values[key] = value.trim();
        if (key !== 'message' && /[\r\n]/.test(value)) throw new Error();
      }
      if (!values.name || !values.phone || !emailPattern.test(values.email)) throw new Error();
      body = values;
    } catch {
      return reply(400, { ok: false, message: 'Please check your name, email, phone and field lengths, then try again.' });
    }
    let transport;
    try {
      transport = createTransport(smtpConfig(env));
    } catch {
      logger.error('contact_email_configuration_missing');
      return reply(503, { ok: false, message: 'The enquiry service is unavailable. Please contact support@prosurfaceworks.com or use WhatsApp.' });
    }
    try {
      const result = await transport.sendMail({
        from: { name: 'Pro Surface Works', address: env.SMTP_FROM },
        to: RECIPIENT,
        replyTo: { name: body.name, address: body.email },
        subject: 'New website quote enquiry',
        text: 'New enquiry from the Pro Surface Works contact form\n\n' +
          Object.entries(fields).map(([key, [label]]) => `${label}: ${body[key] || '(not supplied)'}`).join('\n\n'),
      });
      if (!result.accepted?.some(address => String(address).toLowerCase() === RECIPIENT) || result.rejected?.length) {
        throw new Error('Recipient not accepted');
      }
      logger.info('contact_email_accepted', { messageId: result.messageId });
      return reply(200, { ok: true, message: 'Thank you! Your message has been sent. Our support team will get back to you as soon as possible.' });
    } catch (error) {
      // Do not log SMTP responses, credentials or enquiry contents.
      logger.error('contact_email_failed', { code: /^[A-Z_]+$/.test(error.code || '') ? error.code : 'SEND_FAILED' });
      return reply(502, { ok: false, message: 'We could not confirm your enquiry was sent. Your details are still here. Please try again or contact us by email or WhatsApp.' });
    } finally {
      transport.close?.();
    }
  };
}
module.exports = { createHandler, smtpConfig };
