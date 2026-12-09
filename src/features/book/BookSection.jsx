import PropTypes from "prop-types";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger.js";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const CARD =
  "relative z-10 flex flex-col px-4 md:px-6 rounded-2xl w-full h-auto border shadow-container border-rule-dark backdrop-blur-sm bg-panel-dark/[0.85] focus-within:!transform-none focus-within:!opacity-100";

const CARD_HEADING =
  "font-stencil uppercase tracking-label text-2xl font-regular text-field-dark";

export const BookSection = ({ title, id, children }) => {
  const frameRef = useRef(null);
  const cardRef = useRef(null);

  useGSAP(() => {
    const motion = gsap.matchMedia();
    motion.add({
      desktop: "(min-width: 1024px)",
      allowsMotion: "(prefers-reduced-motion: no-preference)",
    }, ({ conditions }) => {
      if (!conditions.allowsMotion) return;

      const card = cardRef.current;
      const travel = conditions.desktop ? 64 : 48;

      // The frame stays in document flow while the card moves in both directions.
      gsap.timeline({
        scrollTrigger: {
          trigger: frameRef.current,
          start: "top 97%",
          end: "bottom 13%",
          scrub: 0.35,
        },
      })
        .fromTo(card, { y: travel, opacity: 0.12 }, {
          y: 0,
          opacity: 1,
          ease: "power1.out",
          duration: 0.25,
        })
        .to(card, {
          y: -travel * 0.75,
          opacity: 0.16,
          ease: "power1.in",
          duration: 0.17,
        }, 0.83);
    });

    return () => motion.revert();
  });

  return (
    <div ref={frameRef}>
      <section ref={cardRef} aria-labelledby={id} className={CARD}>
        <h2 id={id} className={`${CARD_HEADING} mb-4 pt-5`}>
          {title}
        </h2>
        {children}
      </section>
    </div>
  );
};

BookSection.propTypes = {
  title: PropTypes.string.isRequired,
  id: PropTypes.string.isRequired,
  children: PropTypes.node,
};
