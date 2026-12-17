# Contact email delivery

Status: implementation tested locally; production delivery is NOT verified or resolved.

## Root cause

The live `/contact/` HTML and source form had neither an action nor a method, and
no JavaScript submission listener, backend API or mail transport existed. The
browser defaulted to GET on the current page, putting fields in the query string
without sending an email. This was a missing delivery implementation.

## Implementation

- `api/contact.js` is a Vercel Node function, separate from the static Astro pages.
- `server/contact.cjs` validates input and sends all nine fields as plain text
  using authenticated SMTP with TLS and certificate verification enforced.
- Recipient is fixed to `support@prosurfaceworks.com`; customer email is Reply-To.
  From must belong to `prosurfaceworks.com` and be authorized by the mail provider.
- Success requires SMTP acceptance for the recipient. Missing configuration,
  authentication errors and SMTP rejection return errors. The browser preserves
  entered data on errors and prevents repeat clicks while sending.
- Credentials are runtime server variables; no PUBLIC_ variables or client secrets.
  Logs contain only a message ID or sanitized failure code, not enquiry contents.
- The existing layout, metadata and static rendering are preserved. The hidden
  honeypot and origin checks provide basic abuse filtering; configure production
  firewall rate limits for POST `/api/contact` as appropriate for traffic.

## Production configuration and completion

1. Use the Vercel project actually serving `www.prosurfaceworks.com`. The locally
   authenticated account has an older `pro-surface-work` project but cannot inspect
   the live domain deployment; do not assume these are the same deployment.
2. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS and SMTP_FROM in that project's
   server environment. `.env.example` shows Hostinger defaults based on DNS.
   Confirm the actual account/provider settings; store the password securely.
3. Run `node --env-file=.env scripts/verify-smtp.cjs` with an ignored local file,
   or run that verifier in a secure server environment. It tests authentication
   without sending a message. Never commit the environment file.
4. Deploy the repository including root `api/` and `server/`, not only `dist/`.
   `npm run build` builds static pages; `vercel dev` is needed to exercise the
   Vercel function locally. Astro dev/preview alone do not serve the function.
5. Submit the production contact form with every field populated and a unique
   test identifier in the message. Record HTTP status and the SMTP message ID.
6. Open the support mailbox and locate the test in Inbox (not only Spam or a
   provider queue). Check every field and Reply-To, then inspect Authentication-
   Results for SPF, DKIM and DMARC alignment. Record receipt and headers before
   marking resolved. SMTP acceptance alone does not prove inbox delivery.

## DNS observations, 17 December 2026

- MX: `mx1.hostinger.com` (priority 5), `mx2.hostinger.com` (priority 10).
- SPF: `v=spf1 include:_spf.mail.hostinger.com ~all`.
- DKIM: `hostingermail-a`, `hostingermail-b`, `hostingermail-c` selectors point to
  corresponding `*.dkim.mail.hostinger.com` CNAMEs; public key records resolve.
- DMARC: `v=DMARC1; p=none` (monitoring policy).

These public records exist. Actual sender authorization, domain status in the
provider account, authentication and signed-message alignment remain unverified.
Do not add a second SPF record or change DMARC enforcement without checking all
legitimate senders. Hostinger credentials and support inbox access were unavailable.

## Test results

- `npm run test:contact`: passes, including real SMTP protocol exchange against
  a local test server with authentication, all field contents, Reply-To,
  final DATA rejection, failed authentication, validation, configuration failure
  and recipient acceptance checks. This server does not deliver to a real inbox.
- `npm run build`: passes.
- `npm run check:seo`: passes (36 pages and 135 hosting redirects).
- `smtp.hostinger.com:465`: TLS 1.3 connection established with certificate
  validation successful. No account authentication attempted without credentials.
- `npm run check:performance`: fails on an unchanged blog image without width
  metadata in `how-often-should-you-polish-marble-floors`; unrelated to this change.
- Production deployment, production SMTP authentication, browser end-to-end test
  and recipient Inbox receipt: pending required access/configuration.

Implementation references: [Nodemailer SMTP](https://nodemailer.com/smtp) and
[Vercel Node functions](https://vercel.com/docs/functions/runtimes/node-js).
