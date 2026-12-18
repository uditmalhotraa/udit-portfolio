import { CartridgeIcon } from "../../components/icons/CartridgeIcon";
import { authorPhoto } from "../../data/pages.js";
import PropTypes from "prop-types";
import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";


gsap.registerPlugin(useGSAP);

let hasPlayedEntrance = false;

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
      className="book-hero"
    >
      <div className="book-silk" aria-hidden="true" />
      <div className="book-hero-body">
        <div className="book-intro">
          <span className="book-hero-badge">Historical Fiction · 2025</span>
          <h1 id="book-title" data-hero-title>{title}</h1>
          <p data-hero-tagline>{tagline}</p>
          <div className="book-actions">
            <a className="book-primary" href="#book-heading">Get the book <span className="book-profile" aria-hidden="true"><CartridgeIcon /></span></a>
            <a className="book-secondary" href="#inside-the-novel">Inside the novel <CartridgeIcon /></a>
          </div>
          <p className="book-availability">Available in paperback and eBook.</p>
        </div>
        <div className="book-portrait">
          <img data-hero-image src="/images/terror-2016-960.webp"
            srcSet="/images/terror-2016-480.webp 480w, /images/terror-2016-960.webp 960w, /images/terror-2016-1440.webp 1440w"
            sizes="(max-width: 720px) min(88vw, 440px), min(39vw, 440px)"
            width={960} height={1280} alt={authorPhoto.alt} fetchPriority="high" decoding="async" />
          <span aria-hidden="true" data-hero-sweep />
        </div>
      </div>
    </section>
  );
};

BookHero.propTypes = {
  title: PropTypes.string.isRequired,
  tagline: PropTypes.string.isRequired,
};
