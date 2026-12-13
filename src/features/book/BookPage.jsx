import { useRef, useState } from "react";
import { Header } from "../../components/Header";
import { Footer } from "../../components/Footer";
import { BookHero } from "./BookHero";
import { BookPurchase } from "./BookPurchase";
import { BookSection } from "./BookSection";
import { Chronology } from "./Chronology";
import book from "./book.json";
import { useIndiaTimeZone } from "./useIndiaTimeZone";

const jsonLd = (b) => ({
  "@context": "https://schema.org",
  "@type": "Book",
  name: b.name,
  author: {
    "@type": "Person",
    name: "Udit Malhotra",
    url: "https://uditmalhotra.com",
  },
  url: "https://uditmalhotra.com",
  image: "https://uditmalhotra.com/images/terror-2016-1440.webp",
  inLanguage: b.language || "en",
  datePublished: b.datePublished || undefined,
  isbn: b.isbn || undefined,
  numberOfPages: b.pages || undefined,
  description: b.description || undefined,
  offers: [b.offerEbook, b.offerPaperback].filter(Boolean).map((o) => ({
    "@type": "Offer",
    price: o.price,
    priceCurrency: o.currency,
    url: o.url,
    availability: "https://schema.org/InStock",
  })),
});

export const BookPage = () => {
  const contentRef = useRef(null);
  const indiaTimeZone = useIndiaTimeZone();
  const [selectedStorefront, setSelectedStorefront] = useState(null);
  const storefront = selectedStorefront ?? (indiaTimeZone ? "IN" : "US");
  const featured = book[0];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd(featured)).replace(/</g, "\\u003c"),
        }}
      />

      <a
        href="#content"
        onClick={(event) => {
          event.preventDefault();
          contentRef.current.focus({ preventScroll: true });
          contentRef.current.scrollIntoView({ behavior: "instant" });
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:z-[100] focus:top-4 focus:left-4 focus:rounded-md focus:px-4 focus:py-2 focus:font-mono focus:uppercase text-ink focus:bg-panel-dark focus:text-ink-dark"
      >
        Skip to content
      </a>

      <div className="relative flex flex-col w-full bg-surface-dark">
        <Header>
          <div className="relative isolate shrink-0 before:pointer-events-none before:absolute before:inset-x-0 before:inset-y-1.5 before:-z-10 before:rounded-lg before:border before:border-[#667563] before:bg-panel-dark hover:before:border-field-dark focus-within:before:outline focus-within:before:outline-2 focus-within:before:outline-brass-dark lg:before:inset-y-0">
            <select
              aria-label="Amazon storefront"
              value={storefront}
              onChange={(event) => setSelectedStorefront(event.target.value)}
              className="h-12 w-[4.5rem] cursor-pointer appearance-none rounded-lg border border-transparent bg-transparent pl-3 pr-8 font-mono text-base font-bold text-ink-dark [color-scheme:dark] focus:[outline:none] lg:w-20"
            >
              <option value="IN">IN</option>
              <option value="US">US</option>
            </select>
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 h-3 w-3 -translate-y-1/2 text-ink-dark/70"
              viewBox="0 0 12 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m2.5 4.5 3.5 3.5 3.5-3.5" />
            </svg>
          </div>
        </Header>

        {/* pb-24 on mobile clears the fixed buy bar rendered by BookPurchase. */}
        <main
          id="content"
          ref={contentRef}
          tabIndex={-1}
          className="flex flex-col lg:flex-row px-5 lg:px-0 mt-[5.5rem] lg:mt-28 scroll-mt-[5.5rem] lg:scroll-mt-28 mb-10 pb-24 lg:pb-0 gap-12 w-full max-w-[768px] lg:max-w-[986px] xl:max-w-[1236px] 2xl:max-w-[1456px] mx-auto"
        >
          <BookHero
            title={featured.name}
            tagline={featured.tagline || "Inspired by the Pathankot airbase attack"}
          />

          <div className="flex flex-col w-full min-w-0 gap-12 mt-0">
            <div className="flex flex-col w-full gap-8">
              <BookPurchase
                isIndia={storefront === "IN"}
                animatePriceChange={selectedStorefront !== null}
              />

              <BookSection title="About" id="about-heading">
                <div className="flex flex-col mb-6 border-t border-rule-dark mt-1 pt-5">
                  <p className="font-body text-base leading-relaxed text-ink-dark">
                    Inspired by actual events, this powerful novel unravels the untold
                    stories of bravery, fear, and sacrifice during the Pathankot
                    Airbase terror attack, where ordinary lives met extraordinary
                    courage. Right from the making of a terrorist to the end. It shows
                    the psychology of terrorism, the war industry and the involvement
                    of power and money as the driving force. Providing a deep dive
                    into the mysteries and thrills of how our world works, along with
                    a humanitarian approach for a better future.
                  </p>
                </div>
              </BookSection>

              <BookSection title="Chronology" id="chronology-heading">
                <div className="flex flex-col mb-6 border-t border-rule-dark mt-1 pt-6">
                  <Chronology />
                </div>
              </BookSection>
            </div>
            <Footer />
          </div>
        </main>
      </div>
    </>
  );
};
