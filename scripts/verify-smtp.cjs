// Run with server-only variables loaded, e.g. node --env-file=.env scripts/verify-smtp.cjs.
const nodemailer = require('nodemailer');
const { smtpConfig } = require('../server/contact.cjs');
(async () => {
  const transport = nodemailer.createTransport(smtpConfig(process.env));
  try {
    await transport.verify();
    console.log('SMTP TLS connection and authentication verified. No email sent; inbox delivery still requires a contact-form test.');
  } finally {
    transport.close();
  }
})().catch(error => {
  console.error('SMTP verification failed. Check server configuration and provider credentials.', /^[A-Z_]+$/.test(error.code || '') ? error.code : 'CONFIG_OR_CONNECTION_ERROR');
  process.exitCode = 1;
});
