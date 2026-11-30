# Search and AI crawler access

All public content pages are static HTML, allow indexing, have canonical URLs, and are linked from other pages. `/robots.txt` allows every user agent and advertises `/sitemap.xml`. The sitemap and optional `/llms.txt` directory share one page inventory in `src/data/sitePages.ts`.

The sitemap omits `lastmod`: a shared date is not evidence that every page's main content changed. Add dates only when accurate modification dates are tracked per page.

## Before deployment

```sh
npm run build
npm run check:seo
npm run check:performance
```

Include the generated `vercel.json` in the deployment. Vercel reads its redirect configuration before the build; it includes canonical redirects for reviews and each blog article.

## After deployment

1. Confirm `https://www.prosurfaceworks.com/reviews/`, `/robots.txt`, `/sitemap.xml`, and `/llms.txt` return HTTP 200 publicly, with no login, bot challenge, or `X-Robots-Tag: noindex` header. Hosting firewall settings are separate from repository settings.
2. In the verified Google Search Console property, submit `https://www.prosurfaceworks.com/sitemap.xml` under Sitemaps. Inspect `https://www.prosurfaceworks.com/reviews/`, run the live URL test, then request indexing. Inspect the blog and projects pages too: these previously had `noindex`.
3. Submit the same sitemap in the verified Bing Webmaster Tools property and use URL Inspection for the reviews page.
4. Monitor the indexing reports. Crawl permission, sitemap submission, and indexing requests do not guarantee inclusion or timing. AI services make their own crawling and inclusion decisions; `llms.txt` is an optional directory, not an indexing submission API.

Google and Bing verification files already exist in this project. Their presence does not prove that the current operator has access to the corresponding webmaster accounts.

## Customer review cards and source snapshots

The reviews page uses `ReviewCards.astro` and `src/data/customer-reviews.json`. Cards are rendered as HTML at build time and do not require an embed service or client-side JavaScript. The layout shows public display names, initials, actual star ratings, available publication dates, exact excerpts, and source links. These are manually checked snapshots, not a live feed.

Sources checked on 30 November 2026:

- **Google:** Three selected five-star reviews from the supplied business listing. The business identity matched Pro Surface Works at 14 Roberts Ln and the website domain. Overall rating: **4.5 / 5 from 8 reviews**, separate from the displayed selection. The owner's requested 5 / 5 from 20 reviews was not supported by the source and is not displayed. Source feature ID: `0x31da192c0e9890e3:0xbc7dc5bd7c339c63`; place ID: `ChIJ45CYDiwZ2jERY5wzfL3Ffbw`. Individual review IDs are retained in the data. The provider did not return original Google review permalinks, so card links explicitly open the supplied Google business listing, not a claimed individual permalink. The direct write-review URL resolves to Google's sign-in flow for this place ID.
- **Trustpilot:** Reynolds Hronec, five stars, published 9 November 2026. [Original review](https://www.trustpilot.com/reviews/6af207db3d5d2958a115a072). This is an individual rating, not the profile's TrustScore.
- **Carousell:** Four selected five-star reviews by wallflower9001, ml1ml, conanchow, and shahin8510 from the [business review profile](https://www.carousell.sg/u/pro_surface_works/?tab=reviews). Each star rating was checked against the source HTML. The profile identifies Pro Surface Works and its domain. Cards retain exact short excerpts, mark omissions, and link to the profile; individual review permalinks and exact publication dates were unavailable, so none are invented.
- **Facebook:** Four customer posts supplied by the owner, with text, author names, publication dates, and direct permalinks checked against the public posts: Edward Martin (19 November), Smith n (18 November), Amelia Jones (17 November), and Thomas Brown (13 November 2026). Each card contains an exact excerpt and an expandable full review using the supplied text. These posts do not provide numerical star ratings, so the cards display a recommendation label instead. Full text is included in static HTML inside native disclosure elements, with no JavaScript dependency.

The owner confirmed the no-payments, discounts, gifts, or free-services-for-reviews policy. The page explicitly labels its cards as selected positive testimonials, rather than a complete or unfiltered feed. The page credits public display names and does not claim that separate reviewer permission was collected. The projects paragraph describes the existing projects page accurately.

When refreshing cards, verify the original wording, rating, attribution, date, and source URL, and update the capture date. Keep excerpts short, preserve meaning, and mark omissions. Do not manufacture ratings or label a profile link as an individual review permalink. No self-serving `AggregateRating` or `Review` rich-result markup is emitted.

References: [Google sitemap submission](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [Google robots.txt guidance](https://developers.google.com/search/docs/crawling-indexing/robots/intro), [OpenAI crawler guidance](https://developers.openai.com/api/docs/bots).

## Getting live review embeds

- **Trustpilot:** Sign into Trustpilot Business → Share & promote → Website widgets. Choose a widget available on your plan, configure it, then select **Get code**. Supply both the script and HTML snippets. The free plan's Review Collector invites new reviews; it is not a feed of existing reviews. [Official setup instructions](https://help.trustpilot.com/s/article/Add-a-service-review-TrustBox-widget?language=en_US), [free plan features](https://help.trustpilot.com/s/article/Getting-started-with-Trustpilot-s-Free-plan?language=en_US).
- **Google:** Google's official route for displaying review text is the Places API / Maps JavaScript API. Set up a Maps Platform project and a restricted API key with the required APIs enabled, or generate a Google Reviews widget through a provider you already use. A Maps “Share → Embed a map” snippet displays a map, not a complete review feed. Review attribution must be preserved. Do not commit an unrestricted API key. [Official reviews integration](https://developers.google.com/maps/documentation/javascript/place-reviews).
- **Facebook:** Open a specific public recommendation/post and use its menu → **Embed Post**, where available. Supply the generated snippet or the individual public post permalink. A page-level `/reviews` URL alone cannot identify a post to embed, and private posts cannot be embedded. [Official embedded post instructions](https://developers.facebook.com/documentation/plugins/embedded-posts).

Keep the static platform links and FAQ content when adding widgets so the page remains useful when third-party scripts fail or a crawler does not execute JavaScript. Do not create new subscriptions or billing-enabled API projects without the owner's direction.
