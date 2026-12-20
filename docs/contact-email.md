# Contact form email delivery

## Current implementation

The contact page sends directly from the browser to Web3Forms over HTTPS. It can
run on any static website host; no Vercel function or SMTP password is required.
The Web3Forms form must have **support@prosurfaceworks.com** as its recipient.
The public access key identifies that form and is embedded when Astro builds.
The mailbox owner supplied the form key on 20 December 2026; it is configured
in `src/pages/contact.astro`, so deployment needs no environment variables.

All nine enquiry fields are sent, with the customer's email used by Web3Forms as
Reply-To. The subject is `New website quote enquiry — Pro Surface Works`. An
unchecked honeypot complements Web3Forms' spam filtering.

The page shows a sending state and prevents duplicate submissions while waiting.
Only an HTTP success with JSON `success: true` shows:

> Thank you! Your message has been sent.
> Our support team will get back to you as soon as possible.

The confirmation receives focus and scrolls into view on desktop and mobile.
Rejected submissions, missing configuration, invalid responses, connection errors
and a 45-second timeout preserve the customer's fields and display retry guidance
plus email and WhatsApp links. No automatic retry is used, because a timed-out
request may already have been accepted. Native HTML submission (without
JavaScript) uses Web3Forms' hosted confirmation page.

## One-time setup

1. Create a free account at https://app.web3forms.com/ using
   **support@prosurfaceworks.com**. The mailbox owner must accept the provider's
   terms and complete email verification.
2. Create a form named **Pro Surface Works contact** and verify its notification
   recipient is **support@prosurfaceworks.com**. Copy its public access key.
3. The current form key is already configured in `src/pages/contact.astro`.
   To use a different form, update that public identifier or override it with
   `PUBLIC_WEB3FORMS_ACCESS_KEY` in the **build environment**. `.env.example`
   documents the optional override. This identifier is intended for browser use.
4. Rebuild with `npm run build` and deploy `dist/` using the site's normal workflow.
   Changing the environment variable alone does not update an existing build.
5. Submit a clearly labelled test through the deployed `/contact/` page. Verify
   the sent confirmation, receipt in the support Inbox, all nine field values and
   Reply-To before calling production delivery verified. API acceptance does not
   independently prove Inbox receipt.

As checked on 20 December 2026, Web3Forms' free plan allows **250 submissions per
month**, with unlimited forms and domains. Once the quota is exhausted it stops
accepting submissions until the next month or a plan upgrade. Monitor usage in
its dashboard. Submitted enquiries are processed and stored by Web3Forms; review
its retention settings and ensure the site's privacy disclosure covers it.

## Verification and current limitations

- On 20 December 2026, live HTTP headers and `www` DNS confirmed Vercel hosting.
- A labelled diagnostic POST to the live `/api/contact` returned HTTP 503. In the
  existing handler this indicates missing or invalid SMTP configuration.
- FormSubmit was evaluated but not selected: submission requests timed out in
  both command-line and browser checks. Activation email receipt was not verified.
- Web3Forms mailbox verification and form creation are complete, and the real
  public key is configured in the source. The provider's form settings confirm
  `support@prosurfaceworks.com` is the sole recipient.
- A real browser submission from the rebuilt local contact page succeeded on
  20 December 2026 at approximately 22:23 Asia/Dhaka. The page displayed the sent
  confirmation and cleared the fields. Web3Forms recorded one non-spam submission
  named `Website delivery test — no quote needed`; its message identifier is
  `PSW-20261220-WEB3FORMS-01`. This was a real provider request, not a mocked test.
- Production deployment and support mailbox Inbox receipt remain pending
  verification. The Web3Forms submissions inbox is not the recipient mailbox.
- `npm run test:contact:ui` runs desktop Chrome, Android Chrome and iPhone WebKit
  tests: all 27 passed on 20 December 2026. Provider calls are intercepted; no real emails are sent. The web server
  uses an explicitly fake public key for these tests only.
- `npm run test:contact` covers the optional legacy SMTP handler, including local
  SMTP protocol acceptance/rejection: all three passed on 20 December 2026.
  These tests do not prove production delivery.

The old `api/contact.js`, `server/contact.cjs` and `scripts/verify-smtp.cjs` remain
available for a future SMTP deployment, but the contact page does not call them.
Their `SMTP_*` settings are optional and unrelated to Web3Forms setup.

## Provider references

- [Installation and public form keys](https://docs.web3forms.com/getting-started/installation)
- [Free plan, quotas and retention](https://web3forms.com/pricing)
- [Privacy policy](https://web3forms.com/privacy)
