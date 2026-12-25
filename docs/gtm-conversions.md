# GTM conversion hooks

## Floating WhatsApp button

The fixed bottom-right `.whatsapp` link has the text `WhatsApp Us`. Its SVG does
not receive pointer events, so clicking the icon targets the link. GTM's built-in
**Click Text** variable can therefore identify that click as `WhatsApp Us`.
The link's `aria-label` is the same text.

## Web3Forms quote form

On `/contact/`, the form has the HTML ID `quote-request`. Once the Web3Forms
response is HTTP OK **and** contains `success: true`, the page pushes this object
to `window.dataLayer`:

```js
{
  event: 'web3forms_submit_success',
  form_id: 'quote-request',
  form_name: 'Quote request form',
  form_provider: 'Web3Forms'
}
```

Use a GTM **Custom Event** trigger named `web3forms_submit_success` for the form
conversion. The event fires once per confirmed submission, not when the visitor
clicks Submit or when Web3Forms rejects the request. It contains no customer
details or form access key. The page's no-JavaScript HTML fallback redirects to
Web3Forms' hosted success page and cannot push a browser-side data-layer event.

Publishing the corresponding GTM tags and Google Ads conversion settings is a
separate step in the specialist's GTM workspace.
