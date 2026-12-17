const { test } = require('node:test');
const assert = require('node:assert/strict');
const { SMTPServer } = require('smtp-server');
const nodemailer = require('nodemailer');
const { createHandler, smtpConfig } = require('../server/contact.cjs');

const env = { SMTP_HOST: 'smtp.hostinger.com', SMTP_PORT: '465', SMTP_USER: 'test-user', SMTP_PASS: 'test-password', SMTP_FROM: 'support@prosurfaceworks.com' };
const enquiry = { name: 'Delivery Test', email: 'customer@example.com', phone: '+65 8000 0000', property: 'Residential', surface: 'Marble', service: 'Marble polishing', area: '500 sq ft', date: '2027-01-15', message: 'Test enquiry line one\nTest enquiry line two' };
const logger = { info() {}, error() {} };
async function submit(handler, body = enquiry, overrides = {}) {
  const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(code) { this.code = code; return this; }, json(value) { this.body = value; return this; } };
  await handler({ method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://www.prosurfaceworks.com' }, body, ...overrides }, res);
  return res;
}

test('authenticated SMTP integration: complete message, rejection and authentication failure', async (t) => {
  let raw = '', reject = false, authenticated = false;
  const smtp = new SMTPServer({
    // Plain SMTP is confined to this loopback test server. Production requires TLS.
    disabledCommands: ['STARTTLS'], allowInsecureAuth: true,
    onAuth(auth, session, callback) {
      authenticated = auth.username === env.SMTP_USER && auth.password === env.SMTP_PASS;
      callback(authenticated ? null : new Error('Invalid credentials'), authenticated ? { user: 'test' } : undefined);
    },
    onRcptTo(address, session, callback) {
      assert.equal(address.address, 'support@prosurfaceworks.com');
      callback();
    },
    onData(stream, session, callback) {
      raw = '';
      stream.on('data', chunk => { raw += chunk.toString(); });
      stream.on('end', () => callback(reject ? new Error('Delivery rejected') : null));
    },
  });
  await new Promise(resolve => smtp.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => smtp.close(resolve)));
  const make = (password = env.SMTP_PASS) => createHandler({ env, logger, createTransport: config => nodemailer.createTransport({
    ...config, host: '127.0.0.1', port: smtp.server.address().port, secure: false,
    requireTLS: false, ignoreTLS: true, auth: { user: env.SMTP_USER, pass: password },
  }) });
  const success = await submit(make());
  assert.equal(authenticated, true);
  assert.equal(success.code, 200);
  assert.equal(success.body.ok, true);
  assert.match(raw, /Reply-To: Delivery Test <customer@example.com>/);
  assert.match(raw, /To: support@prosurfaceworks.com/);
  for (const value of Object.values(enquiry)) assert.ok(raw.replace(/\r\n/g, '\n').includes(value), value);
  reject = true;
  assert.equal((await submit(make())).code, 502);
  assert.equal((await submit(make('wrong-password'))).code, 502);
});

test('validation, unavailable configuration and method/origin checks do not report success', async () => {
  let sent = false;
  const handler = createHandler({ env, logger, createTransport() { sent = true; throw new Error(); } });
  for (const body of [{ ...enquiry, email: 'bad' }, { ...enquiry, name: 'Name\r\nBcc: other@example.com' }, { ...enquiry, message: 'x'.repeat(5001) }, { ...enquiry, website: 'bot' }, { ...enquiry, phone: [] }]) {
    assert.equal((await submit(handler, body)).code, 400);
  }
  assert.equal((await submit(handler, enquiry, { method: 'GET' })).code, 405);
  assert.equal((await submit(handler, enquiry, { headers: { origin: 'https://attacker.example' } })).code, 403);
  assert.equal(sent, false);
  assert.equal((await submit(createHandler({ env: {}, logger }))).code, 503);
});

test('production TLS and acceptance checks', async () => {
  assert.equal(smtpConfig(env).secure, true);
  assert.equal(smtpConfig({ ...env, SMTP_PORT: '587' }).requireTLS, true);
  assert.equal(smtpConfig(env).tls.rejectUnauthorized, true);
  assert.throws(() => smtpConfig({ ...env, SMTP_PORT: '25' }));
  assert.throws(() => smtpConfig({ ...env, SMTP_FROM: 'customer@example.com' }));
  const handler = createHandler({ env, logger, createTransport: () => ({ sendMail: async () => ({ accepted: [], rejected: ['support@prosurfaceworks.com'] }) }) });
  assert.equal((await submit(handler)).code, 502);
});
