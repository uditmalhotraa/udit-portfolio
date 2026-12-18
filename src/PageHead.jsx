import PropTypes from "prop-types";
import { authorPhoto, origin, missingPage } from "./data/pages.js";
import profiles from "./data/social.json";
import books from "./features/book/book.json";

function siteEntity(fragment) {
  return { "@id": origin + "/#" + fragment };
}

function entityGraph(page) {
  const url = origin + page.path;
  const person = {
    "@type": "Person",
    ...siteEntity("udit-malhotra"),
    name: "Udit Malhotra",
    url: origin + "/",
    sameAs: profiles.map(profile => profile.link),
  };
  const website = {
    "@type": "WebSite",
    ...siteEntity("website"),
    name: "Udit Malhotra",
    url: origin + "/",
    publisher: siteEntity("udit-malhotra"),
    inLanguage: "en",
  };
  const webpage = {
    "@type": "WebPage",
    "@id": url + "#webpage",
    url,
    name: page.title,
    description: page.description,
    isPartOf: siteEntity("website"),
    inLanguage: "en",
  };
  const graph = [person, website, webpage];
  if (page.path === "/") {
    person.image = siteEntity("author-photo");
    webpage.about = siteEntity("udit-malhotra");
    webpage.mainEntity = siteEntity("terror-2016");
    webpage.primaryImageOfPage = siteEntity("author-photo");
    graph.push(
      {
        "@type": "Book",
        ...siteEntity("terror-2016"),
        name: books[0].name,
        author: siteEntity("udit-malhotra"),
        genre: "Historical fiction",
        inLanguage: "en",
        mainEntityOfPage: { "@id": webpage["@id"] },
        description: "A historical fiction novel inspired by the January 2016 Pathankot airbase attack.",
      },
      {
        "@type": "ImageObject",
        ...siteEntity("author-photo"),
        contentUrl: origin + authorPhoto.path,
        caption: authorPhoto.alt,
        width: authorPhoto.width,
        height: authorPhoto.height,
      },
    );
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

export default function PageHead({ page }) {
  const url = origin + page.path;
  const home = page.path === "/";
  return <>
    <title>{page.title}</title>
    <meta name="description" content={page.description} />
    {page.noindex && <meta name="robots" content="noindex" />}
    {page.path !== missingPage.path && <>
      <link rel="canonical" href={url} />
      <meta property="og:site_name" content="Udit Malhotra" />
      <meta property="og:type" content="website" />
      <meta property="og:locale" content="en_IN" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={page.title} />
      <meta property="og:description" content={page.description} />
      <meta name="twitter:card" content={home ? "summary_large_image" : "summary"} />
      <meta name="twitter:title" content={page.title} />
      <meta name="twitter:description" content={page.description} />
      {home && <>
        <meta property="og:image" content={origin + authorPhoto.path} />
        <meta property="og:image:type" content="image/webp" />
        <meta property="og:image:alt" content={authorPhoto.alt} />
        <meta property="og:image:width" content={String(authorPhoto.width)} />
        <meta property="og:image:height" content={String(authorPhoto.height)} />
        <meta name="twitter:image" content={origin + authorPhoto.path} />
        <meta name="twitter:image:alt" content={authorPhoto.alt} />
      </>}
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(entityGraph(page)).replace(/</g, "\\u003c"),
      }} />
    </>}
  </>;
}

PageHead.propTypes = { page: PropTypes.shape({
  path: PropTypes.string.isRequired, title: PropTypes.string.isRequired, description: PropTypes.string.isRequired,
  noindex: PropTypes.bool,
}).isRequired };
