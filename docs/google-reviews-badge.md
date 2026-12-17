# Floating Google reviews badge

`src/components/GoogleReviewsBadge.astro` is included once in the global layout.
It links to https://maps.app.goo.gl/3xXDSNHKFsE3sano7 in a new tab.

The linked Google Maps listing displayed **4.7** when checked directly on
17 December 2026. The owner subsequently requested displaying **5.0** instead.
That display value is owner-supplied, not independently verified, and the tooltip
does not claim verification. This is not a live ratings feed. The caption has been
removed. Existing review-page data and SEO have not been changed.

Recheck the linked listing before updating `rating` and `expiresAt`
in the component. On 16 January 2027 the badge falls back to “Read customer
reviews” until reverified. The expiry is checked at build time and in the browser
so old deployments with JavaScript enabled also stop displaying the old rating.

The unmodified Google G image is hosted locally at `/google-g.png` (2,392 bytes),
downloaded from Google's official asset:
https://www.gstatic.com/images/branding/product/2x/googleg_48dp.png
The badge loads no third-party widget, font, API or tracking script. Explicit image
dimensions and fixed positioning avoid shifting page content. Motion uses opacity
and transforms, with animations and transitions disabled for reduced motion.

The badge reserves horizontal space for WhatsApp, sits below navigation, and hides
while the mobile menu, modal dialogs or a `[data-cookie-banner]` element are open.
No cookie banner currently exists in the repository. Future banners should use
that attribute and toggle `hidden` when closed. On mobile it also hides while a
form field has focus to avoid obstructing input above the onscreen keyboard.
