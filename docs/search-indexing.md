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

## Reviews content still requiring owner input

- Platform-issued Google, Facebook, and Trustpilot embed codes were not supplied. The page uses accessible profile links and a short sourced Trustpilot excerpt instead of empty widgets or invented reviews. The excerpt links directly to the original review and does not reproduce the customer's name.
- Google resolved to Pro Surface Works and the Trustpilot profile was accessible during implementation. Facebook prevented automated verification; its supplied reviews URL matches the Facebook profile already used in the site footer. The Carousell short link responded, but its final profile identity was not independently verified.
- The owner confirmed the “no payments, discounts, gifts, or free services for reviews” statement, which is included on the page. No ratings, counts, or customer names are published.
- The projects paragraph describes the current projects page, which introduces services and says detailed case studies are being prepared.

References: [Google sitemap submission](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [Google robots.txt guidance](https://developers.google.com/search/docs/crawling-indexing/robots/intro), [OpenAI crawler guidance](https://developers.openai.com/api/docs/bots).

## Getting live review embeds

- **Trustpilot:** Sign into Trustpilot Business → Share & promote → Website widgets. Choose a widget available on your plan, configure it, then select **Get code**. Supply both the script and HTML snippets. The free plan's Review Collector invites new reviews; it is not a feed of existing reviews. [Official setup instructions](https://help.trustpilot.com/s/article/Add-a-service-review-TrustBox-widget?language=en_US), [free plan features](https://help.trustpilot.com/s/article/Getting-started-with-Trustpilot-s-Free-plan?language=en_US).
- **Google:** Google's official route for displaying review text is the Places API / Maps JavaScript API. Set up a Maps Platform project and a restricted API key with the required APIs enabled, or generate a Google Reviews widget through a provider you already use. A Maps “Share → Embed a map” snippet displays a map, not a complete review feed. Review attribution must be preserved. Do not commit an unrestricted API key. [Official reviews integration](https://developers.google.com/maps/documentation/javascript/place-reviews).
- **Facebook:** Open a specific public recommendation/post and use its menu → **Embed Post**, where available. Supply the generated snippet or the individual public post permalink. A page-level `/reviews` URL alone cannot identify a post to embed, and private posts cannot be embedded. [Official embedded post instructions](https://developers.facebook.com/documentation/plugins/embedded-posts).

Keep the static platform links and FAQ content when adding widgets so the page remains useful when third-party scripts fail or a crawler does not execute JavaScript. Do not create new subscriptions or billing-enabled API projects without the owner's direction.
