import PropTypes from "prop-types";
import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import book from "./book.json";
import ArrowRightIcon from "../../components/icons/ArrowRightIcon";
import Kindle from "../../components/icons/Kindle";
import Paperback from "../../components/icons/Paperback";
import { BookSection } from "./BookSection";

gsap.registerPlugin(useGSAP);

const DIVIDER = "border-t border-rule-dark";

const LABEL =
  "font-mono text-[14px] uppercase tracking-label text-field-dark";

const PRESS_FEEDBACK =
  "transition-[color,background-color,border-color,transform] duration-150 ease-out [&:is(:active,[data-pressed])]:duration-75 motion-safe:[&:is(:active,[data-pressed])]:scale-[0.98] motion-reduce:transition-none";

const BUY =
  `${PRESS_FEEDBACK} !z-1 font-body group flex-1 flex flex-col shadow-container backdrop-blur-3xl items-center justify-center gap-1 h-10 py-5 px-3 rounded-xl border border-field-dark bg-panel-dark/[0.5] text-ink-dark uppercase tracking-label text-lg font-bold hover:text-brass-dark hover:border-brass-dark hover:bg-brass-dark/[0.06] [&:is(:active,[data-pressed])]:border-brass-dark [&:is(:active,[data-pressed])]:bg-brass-dark/[0.15] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass-dark`;

const clearPress = ({ currentTarget }) => currentTarget.removeAttribute("data-pressed");

const touchPress = {
  onPointerDown: ({ currentTarget, pointerType, isPrimary }) => {
    if (pointerType === "touch" && isPrimary) currentTarget.setAttribute("data-pressed", "");
  },
  onPointerUp: clearPress,
  onPointerCancel: clearPress,
  onLostPointerCapture: clearPress,
};

/* Fires into whatever analytics is on the page; harmless if neither exists. */
const trackBuy = (format, store) => {
  window.plausible?.("Buy click", { props: { format, store } });
  window.gtag?.("event", "buy_click", { format, store });
};

const BuyButton = ({ href, label, store, price, format, isbn }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    onClick={() => trackBuy(format, store)}
    {...touchPress}
    className={BUY}
  >
    <div className="w-full font-body px-1 lg:px-2.5 flex flex-row items-center justify-between gap-2">
      <div className="flex min-w-0 flex-col items-start leading-4 gap-1">
        <span className="inline-flex text-base items-center gap-[6px]">
          {label}
          <ArrowRightIcon
            aria-hidden="true"
            className="transition-transform duration-150 motion-safe:[@media(hover:hover)]:group-hover:translate-x-1 fill-ink-dark group-hover:fill-brass-dark"
          />
        </span>
        <span className="break-words text-[0.8125rem] leading-5 tracking-normal">
          {isbn}
        </span>
      </div>
      {(store || price) && (
        <div className="flex shrink-0 flex-col items-end leading-4 gap-1">
          <span
            data-storefront-price={price ? "" : undefined}
            className="inline-flex text-lg items-center motion-reduce:!transform-none motion-reduce:!opacity-100"
          >
            {price}
          </span>
          <span className="text-[0.8125rem] leading-5 tracking-normal">
            {store}
          </span>
        </div>
      )}
    </div>
  </a>
);

BuyButton.propTypes = {
  href: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  store: PropTypes.string,
  price: PropTypes.string,
  format: PropTypes.string.isRequired,
  isbn: PropTypes.string.isRequired,
  Icon: PropTypes.elementType.isRequired,
};

/* Spec rows — only the fields you actually supply in book.json get rendered. */
const Spec = ({ items }) => (
  <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
    {items.map(([term, value]) => (
      <div key={term} className="flex flex-col gap-[2px]">
        <dt className={LABEL}>{term}</dt>
        <dd className="font-body text-base text-ink-dark">
          {value}
        </dd>
      </div>
    ))}
  </dl>
);

Spec.propTypes = { items: PropTypes.array.isRequired };

export const BookPurchase = ({ isIndia, animatePriceChange }) => {
  const offersRef = useRef(null);
  const mobilePriceRef = useRef(null);
  const single = book.length === 1;

  const featured = book[0];
  const barURL =
    featured[isIndia ? `linkURLPaperbackIN` : `linkURLPaperbackWorld`];
  const barPrice = featured[isIndia ? "paperbackPriceIN" : "paperbackPriceWorld"];

  useGSAP(() => {
    if (!animatePriceChange || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const prices = [...offersRef.current.querySelectorAll("[data-storefront-price]")];
    if (mobilePriceRef.current) prices.push(mobilePriceRef.current);
    if (prices.length === 0) return;

    gsap.fromTo(prices, { y: 10, opacity: 0.6 }, {
      y: 0,
      opacity: 1,
      duration: 0.32,
      ease: "power2.out",
      clearProps: "transform,opacity",
    });
  }, { dependencies: [isIndia, animatePriceChange], revertOnUpdate: true });

  return (
    <>
      <BookSection title="Get the Book" id="book-heading">
        <div ref={offersRef} className="flex flex-col">
          {book.map((b, index) => {
            const isLast = index === book.length - 1;

            const ebookURL =
              b[isIndia ? `linkURLeBookIN` : `linkURLeBookWorld`];
            const paperbackURL =
              b[isIndia ? `linkURLPaperbackIN` : `linkURLPaperbackWorld`];

            /* Optional fields — omit any and the row disappears:
             * published, format, pages, isbn, language                 */
            const spec = [
              ["Published", b.published],
              ["Format", b.format],
              ["Pages", b.pages],
              ["Language", b.language],
            ].filter(([, v]) => Boolean(v));

            return (
              <article
                key={b.id ?? b.name}
                className={`flex flex-col pt-1 pb-5 ${
                  isLast ? "" : `${DIVIDER} mb-5`
                }`}
              >
                <h3
                  className={
                    single
                      ? "sr-only"
                      : "font-display uppercase tracking-display text-xl font-bold text-ink-dark mb-4"
                  }
                >
                  {b.name}
                </h3>

                {spec.length > 0 && <Spec items={spec} />}

                <div
                  className={`relative flex flex-col items-stretch w-full ${DIVIDER} mt-5 pt-5 gap-3`}
                >
                  <div
                    aria-hidden="true"
                    className=" absolute top-[20%] left-[5%] lg:left-[15%] h-12 w-40 lg:w-56 blur-xl rounded-full bg-brass"
                  ></div>
                  <div
                    aria-hidden="true"
                    className=" absolute bottom-[10%] left-[15%] lg:left-[20%] h-12 w-40 lg:w-72 blur-xl rounded-full bg-brass"
                  ></div>
                  <BuyButton
                    href={ebookURL}
                    label="Get eBook"
                    format="ebook"
                    isbn={`ISBN: ${b.ebookIsbn}`}
                    store={b[isIndia ? `ebookStoreIN` : `ebookStoreWorld`]}
                    price={b[isIndia ? `ebookPriceIN` : `ebookPriceWorld`]}
                    Icon={Kindle}
                  />
                  <BuyButton
                    href={paperbackURL}
                    label="Get Paperback"
                    format="paperback"
                    isbn={`ISBN: ${isIndia ? b.paperbackIsbnIN : b.paperbackIsbnWorld}`}
                    store={
                      b[isIndia ? `paperbackStoreIN` : `paperbackStoreWorld`]
                    }
                    price={
                      b[isIndia ? `paperbackPriceIN` : `paperbackPriceWorld`]
                    }
                    Icon={Paperback}
                  />
                </div>
              </article>
            );
          })}
        </div>
      </BookSection>

      {/* Mobile buy bar. BookPage adds pb-24 on small screens so this never
          covers the footer. */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 p-3 bg-panel-dark/90 backdrop-blur-md border-t border-rule-dark">
        <a
          href={barURL}
          target="_self"
          rel="noopener noreferrer"
          onClick={() =>
            trackBuy(
              "ebook",
              featured[
                isIndia ? `linkURLPaperbackIN` : `linkURLPaperbackWorld`
              ],
            )
          }
          {...touchPress}
          className={`${PRESS_FEEDBACK} flex text-ink items-center justify-center gap-2 w-full rounded-lg bg-brass-dark py-3 font-display uppercase tracking-label text-base font-bold [&:is(:active,[data-pressed])]:bg-brass focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-field`}
        >
          <span>
            Get the book
            {barPrice && (
              <>
                {" @ "}
                <span
                  ref={mobilePriceRef}
                  data-storefront-price
                  className="inline-block motion-reduce:!transform-none motion-reduce:!opacity-100"
                >
                  {barPrice}
                </span>
              </>
            )}
          </span>
        </a>
      </div>
    </>
  );
};

BookPurchase.propTypes = {
  isIndia: PropTypes.bool.isRequired,
  animatePriceChange: PropTypes.bool.isRequired,
};
