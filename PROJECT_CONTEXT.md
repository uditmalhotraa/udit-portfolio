# Udit Malhotra’s author website

Udit Malhotra is an Indian author, Lead Business Analyst and independent product advisor. His historical fiction novel *Terror 2016* was inspired by the January 2016 Pathankot airbase attack, which he witnessed while living inside the Air Force Station.

## Public architecture

- The homepage presents the author, the published novel, the author photograph, the book’s background and regional purchase options. The goal is discovery by author name, book title, and relevant Pathankot book searches.
- The legal documents have standalone paths at /privacy-policy/ and /terms-and-conditions/. Original hash bookmarks are handled at the homepage. The build generates standalone HTML for each route.
- The homepage uses self-hosted Poppins, the UM monogram, a green fabric gradient and paper-grain cards. The four subjects in “Inside the novel” connect to the central book title. A single outgoing line then branches to five individual outcome pills. At widths up to 540px the pills stagger into two rows. A compact forest-green author note follows, with a self-hosted Newsreader quotation. The full chronology is available in a native disclosure under “The story behind the book”. The entrance shine plays once. The portrait swivels gently on a loop, the hero and footer gradients alternate continuously, and the diagram repeats its five-second sequence after entering view. These loops respect reduced motion. The story and regional purchase options share the next fold, and the footer repeats the hero gradient. The former /ulabs/ route is retired.

## Hosting and implementation

GitHub Pages serves https://uditmalhotra.com from the gh-pages branch of uditmalhotraa/UditPortfolio. The main-branch workflow builds with Node 22 and publishes dist/. Hostinger manages the domains. The old .in domain and the www variant forward to the primary domain. URL forwarding details and follow-up checks are in SEO_CHECKLIST.md.

The homepage hydrates React for the storefront selector, animations and purchase tracking. A homepage reload starts at the landing banner. Direct section links keep native fragment navigation. Time zone selects the initial storefront locally. Server-rendered markup uses the worldwide default. Static legal pages use a single paper reading surface, a slim UM header and an in-document analytics preferences control. They share a small production analytics entry with the homepage and need no React hydration. A dedicated 404.html supplies the error document on GitHub Pages.

The photo shows Udit holding the paperback. The owner confirmed both existing Instagram and LinkedIn URLs and approved the eyewitness sentence in the About paragraph and a higher animation opacity for readability.

The Kindle purchase button displays ISBN 978-9334436945 in both storefronts. The paperback button displays the Pothi ISBN 979-8895418277 alongside Indian prices and the Amazon paperback ISBN 978-9334436945 alongside US prices. Udit supplied these display values.

GA4 uses stream G-3QB3SPY78D on the production domain. Udit approved a nonblocking opt-in notice with equal Allow and Decline choices and a persistent preferences control. Measurement uses public route names and curated purchase destinations. The regional selector and typography remain independent of consent.
