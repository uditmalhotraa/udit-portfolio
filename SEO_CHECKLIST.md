# Technical SEO checklist

Audit date 13 December 2026. Implementation is local. Live-domain checks describe the site before this release.

## Completed in code

- [x] Render the homepage and both legal documents to standalone HTML with page-specific titles, descriptions, canonical URLs, social metadata, native navigation and one H1 each.
- [x] Connect Person, Book, WebSite, WebPage and the author ImageObject on the homepage. Use owner-confirmed profile URLs. Keep ambiguous edition details out of the graph.
- [x] Publish sitemap.xml from the page inventory, reference it in robots.txt, and exclude fragments, the error page and the future consulting route. Serve a custom noindex 404 document. Support old legal bookmarks.
- [x] Keep high-priority responsive image loading, correct the intrinsic dimensions, preload the display font, remove client router overhead and serve the legal documents without application JavaScript.
- [x] Keep search-facing URLs on .com. The .in contact address in the terms is an existing mailbox. Changing a website domain does not establish a replacement mailbox.
- [x] Preserve the verification tag, click-tracking hooks, regional purchase destinations, reduced-motion mode and design. Keep internal documents outside the published directory.
- [x] Display owner-confirmed ISBNs alongside regional prices. The Kindle and international paperback buttons both display 978-9334436945. The Indian paperback button displays 979-8895418277.

## Verification

- Original production source and local build inspected. Live sitemap previously returned 404. Legal links previously used hash routes, and the homepage supplied their only HTML document.
- Local release checks cover three JavaScript-disabled documents, all four regional purchase URLs in the UI, legacy bookmark handling, permanent slash redirects, real missing-route responses, canonical and graph references, internal assets, and sitemap membership. All 24 Playwright tests passed. The sitemap passed the Sitemaps.org XML Schema. Local validation checked schema types, property domains, literal and entity ranges, and ID references against the published Schema.org vocabulary on all three indexable pages. The production build and lint passed.
- Local mobile Lighthouse 12.8.2, median of three cold runs per build on equivalent uncompressed localhost static servers. Performance 76 to 78, accessibility 96 to 100, SEO 100 to 100, FCP 3.91 to 3.75 seconds, LCP 4.38 to 4.09 seconds, CLS 0.00148 to 0.00034, TBT 0 ms in both, transferred bytes about 635 to 578 KiB. Lab timings vary. Field INP, LCP, CLS, rankings and traffic require production observations.
- axe scanned the homepage, both legal documents and custom error page at 390 and 1440 pixels. Zero violations reported in the selected WCAG A/AA and best-practice rules. Automated checks do not establish full accessibility conformance.

## Open evidence and administrative work

- [ ] After the GA4 update is approved for release, check consent, the three custom click events and single page views in production DebugView and Realtime. The validation steps are in README.md.

- [ ] Confirm publication dates by edition before adding them to structured data. Amazon India lists the 119-page Pothi paperback with a date of 7 November 2025. The site shows October 2025 without an edition distinction. [Pothi](https://store.pothi.com/book/udit-malhotra-terror-2016/) · [Amazon India paperback](https://www.amazon.in/dp/B0G1H5298X)
- [ ] Check the four Amazon destinations manually in the intended markets. All four short links resolved. The Indian paperback product page confirmed title and details. The other three requests returned 503 at Amazon. LinkedIn returned 999 to the automated client. Both profile URLs were confirmed by the owner.
- [ ] Review Hostinger path forwarding. Both legacy hostnames returned 301 to the primary homepage over HTTPS. A request for /robots.txt?source=audit on either old host also landed on the homepage and lost its path and query. On recheck both authoritative nameservers pointed the apex to Hostinger and www to the apex, but one public resolver still cached GitHub addresses and a request returned 404. Direct HTTPS tests against Hostinger for both names returned 301 and dropped the path and query. Keep the authoritative DNS configuration and arrange equivalent-path forwarding at the redirect service. [Google site move guidance](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes)
- [ ] After explicit release approval, publish through the existing workflow. Recheck HTTPS, non-www preference, slash redirects, missing routes and sitemap on the hosted site. Submit sitemap.xml in the .com Search Console property and inspect the homepage and legal URLs for rendering and selected canonicals. If eligible, complete Change of Address from the verified old property.
- [ ] Monitor field Core Web Vitals, page indexing and query impressions for the author name, title and Pathankot book queries. Review mobile LCP with production compression and actual visit data. Run live rich-results and schema checks after publication. Add /ulabs to discovery only when it launches.

[Google SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) · [JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) · [Sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) · [Structured data policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)
