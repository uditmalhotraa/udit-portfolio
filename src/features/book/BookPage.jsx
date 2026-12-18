import { useRef, useState } from "react";
import { BookHeader } from "./BookHeader";
import { Footer } from "../../components/Footer";
import { BookHero } from "./BookHero";
import { BookPurchase } from "./BookPurchase";
import { BookSection } from "./BookSection";
import { InsideTheNovel } from "./InsideTheNovel";
import chronology from "./chronology.json";
import book from "./book.json";
import { useIndiaTimeZone } from "./useIndiaTimeZone";

export const BookPage = () => {
  const contentRef = useRef(null);
  const indiaTimeZone = useIndiaTimeZone();
  const [selectedStorefront, setSelectedStorefront] = useState(null);
  const storefront = selectedStorefront ?? (indiaTimeZone ? "IN" : "US");
  const featured = book[0];

  return (
    <>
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

      <div className="book-site">
        <BookHeader storefront={storefront} onChange={setSelectedStorefront} />
        <main id="content" ref={contentRef} tabIndex={-1}>
          <BookHero title={featured.name} tagline="Inspired by an event the author witnessed firsthand, Terror 2016 explores the human realities of terrorism, conflict and courage beyond the headlines." />
          <InsideTheNovel title={featured.name} />
          <section className="book-author-note" aria-labelledby="author-note-heading">
            <h2 id="author-note-heading">A note from the author</h2>
            <figure>
              <blockquote>Some stories are written from imagination. Others begin with experiences that never leave us.</blockquote>
              <figcaption>— Udit Malhotra</figcaption>
            </figure>
          </section>
          <div className="book-details">
            <BookSection title="The story behind the book" id="about-heading">
              <div className="book-synopsis">
                <p>Terror 2016 is a historical fiction novel by Indian author Udit Malhotra, who witnessed the January 2016 Pathankot airbase attack while living inside the Air Force Station.</p>
                <p>The novel tells the stories of bravery, fear, and sacrifice during the Pathankot Airbase terror attack, where ordinary lives met extraordinary courage. It follows the making of a terrorist through to the end of the attack.</p>
                <p>The novel explores the psychology of terrorism and the role of power and money in the war industry. It asks how these forces shape ordinary lives and what a more humane future might look like.</p>
              </div>
              <details id="chronology" className="book-timeline">
                <summary>Pathankot attack chronology</summary>
                <ol>
                  {chronology.map(({ id, stamp, text }) => (
                    <li key={id}><strong>{stamp}</strong><p>{text}</p></li>
                  ))}
                </ol>
              </details>
            </BookSection>
            <BookPurchase isIndia={storefront === "IN"} animatePriceChange={selectedStorefront !== null} />
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
};
