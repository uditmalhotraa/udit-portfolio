import PropTypes from "prop-types";
import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import Chip from "../../components/Chip.jsx";

gsap.registerPlugin(useGSAP);

let hasPlayedEntrance = false;

const COVER_ALT =
  "Udit Malhotra holding a paperback copy of his novel Terror 2016";

/* Intrinsic dimensions of the source photo — these reserve the space and stop
 * the layout shifting as it loads. Update to match your actual file. */
const COVER_W = 1170;
const COVER_H = 1462;

export const BookHero = ({ title, tagline }) => {
  const heroRef = useRef(null);

  useGSAP(() => {
    if (hasPlayedEntrance) return;

    const prefersMotion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    if (!prefersMotion.matches) return;

    const wideLayout = window.matchMedia("(min-width: 1024px)").matches;
    const motion = gsap.matchMedia();
    motion.add(prefersMotion.media, () => {
      if (hasPlayedEntrance) return;
      hasPlayedEntrance = true;

      gsap.timeline({ defaults: { ease: "power2.out" } })
        .from("[data-hero-image]", {
          scale: wideLayout ? 1.14 : 1.12,
          duration: 1.25,
        }, 0)
        .from("[data-hero-title]", {
          y: wideLayout ? 34 : 26,
          opacity: 0.55,
          duration: 0.86,
        }, 0)
        .from("[data-hero-tagline]", {
          y: wideLayout ? 36 : 28,
          opacity: 0.35,
          duration: 0.85,
        }, 0.16)
        .from(".book-hero-badge", {
          y: 32,
          opacity: 0.2,
          duration: 0.8,
        }, 0.36)
        .set("[data-hero-sweep]", { xPercent: -78 }, 0.92)
        .to("[data-hero-sweep]", {
          ease: "none",
          keyframes: [
            { xPercent: -45, opacity: 0.76, duration: 0.15, ease: "none" },
            { xPercent: 45, duration: 0.42, ease: "none" },
            { xPercent: 78, opacity: 0, duration: 0.15, ease: "none" },
          ],
        }, 0.92);
    }, heroRef);

    return () => motion.revert();
  }, { scope: heroRef });

  return (
    <section
      ref={heroRef}
      aria-labelledby="book-title"
      className="relative z-20 flex w-full flex-col lg:sticky lg:top-28 lg:w-[456px] lg:shrink-0 lg:self-start xl:w-[584px]"
    >
      <div className="relative z-10 -mx-2 flex flex-col gap-2 rounded-2xl border border-rule-dark bg-panel-dark/70 p-5 shadow-container backdrop-blur-xl md:-mx-4">
        <h1
          id="book-title"
          className="font-stencil uppercase tracking-display text-4xl lg:text-5xl md:text-6xl font-extrabold text-field-dark"
        >
          <span data-hero-title className="block">{title}</span>
        </h1>
        <p data-hero-tagline className="font-mono text-[14px] uppercase tracking-label text-ink-dark/70">
          {tagline}
        </p>
      </div>

      <div className="relative -mt-6 h-[600px] overflow-hidden rounded-2xl border border-rule-dark shadow-container md:h-[824px] lg:-mt-8 lg:h-[524px] xl:h-[724px]">
        <img
          data-hero-image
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
        <span
          aria-hidden="true"
          data-hero-sweep
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(106deg,transparent_30%,#c79a501f_42%,#ffe3ab73_50%,#ffe3ab1f_57%,transparent_69%)] opacity-0"
        />
        <Chip className="book-hero-badge absolute bottom-3 left-3 bg-surface" text="LATEST RELEASE" />
      </div>
    </section>
  );
};

BookHero.propTypes = {
  title: PropTypes.string.isRequired,
  tagline: PropTypes.string.isRequired,
};
