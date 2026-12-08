import PropTypes from "prop-types";
import Chip from "../../components/Chip.jsx";

const COVER_ALT =
  "Udit Malhotra holding a paperback copy of his novel Terror 2016";

/* Intrinsic dimensions of the source photo — these reserve the space and stop
 * the layout shifting as it loads. Update to match your actual file. */
const COVER_W = 1170;
const COVER_H = 1462;

export const BookHero = ({ title, tagline }) => (
  <section
    aria-labelledby="book-title"
    className="relative z-20 flex w-full flex-col lg:sticky lg:top-28 lg:w-[456px] lg:shrink-0 lg:self-start xl:w-[584px]"
  >
    <div className="relative z-10 -mx-2 flex flex-col gap-2 rounded-2xl border border-rule-dark bg-panel-dark/70 p-5 shadow-container backdrop-blur-xl md:-mx-4">
      <h1
        id="book-title"
        className="font-stencil uppercase tracking-display text-4xl lg:text-5xl md:text-6xl font-extrabold text-field-dark"
      >
        {title}
      </h1>
      <p className="font-mono text-[14px] uppercase tracking-label text-ink-dark/70">
        {tagline}
      </p>
    </div>

    <div className="relative -mt-6 h-[600px] overflow-hidden rounded-2xl border border-rule-dark shadow-container md:h-[824px] lg:-mt-8 lg:h-[524px] xl:h-[724px]">
      <img
        src="/images/terror-2016-960.webp"
        srcSet="/images/terror-2016-480.webp 480w,
                /images/terror-2016-960.webp 960w,
                /images/terror-2016-1440.webp 1440w"
        sizes="(min-width: 1280px) 584px, (min-width: 1024px) 456px, 100vw"
        width={COVER_W}
        height={COVER_H}
        alt={COVER_ALT}
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <Chip className="absolute bottom-3 left-3 bg-surface" text="LATEST RELEASE" />
    </div>
  </section>
);

BookHero.propTypes = {
  title: PropTypes.string.isRequired,
  tagline: PropTypes.string.isRequired,
};
