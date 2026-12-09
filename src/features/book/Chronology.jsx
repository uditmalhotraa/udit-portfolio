import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger.js";
import { useGSAP } from "@gsap/react";
import chronology from "./chronology.json";

gsap.registerPlugin(ScrollTrigger);

const STAMP_W = "md:w-[170px]";

export const Chronology = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const itemRefs = useRef([]);
  const listRef = useRef(null);
  const progressRef = useRef(null);

  useGSAP(() => {
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const progress = progressRef.current;
      gsap.set(progress, { visibility: "visible", scaleY: 0 });
      gsap.to(progress, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: listRef.current,
          start: "clamp(top 75%)",
          end: "clamp(bottom 65%)",
          scrub: true,
        },
      });
    });

    return () => motion.revert();
  });

  useEffect(() => {
    const items = itemRefs.current.filter(Boolean);
    if (!items.length || typeof IntersectionObserver === "undefined") return;

    const updateActiveItem = (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) setActiveIndex(Number(visible.target.dataset.index));
    };

    let observer;
    const observeItems = () => {
      observer?.disconnect();
      // IntersectionObserver resolves percentage margins against viewport width.
      const inset = Math.floor(document.documentElement.clientHeight * 0.45);
      observer = new IntersectionObserver(updateActiveItem, {
        rootMargin: `-${inset}px 0px -${inset}px 0px`,
      });
      items.forEach((item) => observer.observe(item));
    };

    observeItems();
    window.addEventListener("resize", observeItems);
    return () => {
      window.removeEventListener("resize", observeItems);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="relative">
      <span
        ref={progressRef}
        aria-hidden="true"
        data-chronology-progress
        className="pointer-events-none absolute inset-y-0 -left-px z-10 w-0.5 origin-top bg-brass-dark shadow-[0_0_7px_#c79a5066] invisible"
      />
      <ol ref={listRef} className="flex flex-col">
        {chronology.map((entry, index) => {
          const isActive = index === activeIndex;
          return (
            <li
              key={entry.id}
              data-index={index}
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              className={`relative flex flex-col md:flex-row md:items-baseline gap-1 md:gap-6 border-l pl-5 md:pl-6 pb-8 last:pb-1 transition-colors duration-500 motion-reduce:transition-none ${
                isActive ? "border-brass-dark" : "border-rule-dark"
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute -left-[3px] top-[9px] z-20 h-[5px] w-[5px] rounded-full transition-colors duration-500 motion-reduce:transition-none ${
                  isActive ? "bg-brass-dark" : "bg-rule-dark"
                }`}
              />

              <span
                className={`${STAMP_W} md:shrink-0 font-mono text-base font-semibold uppercase tracking-label transition-colors duration-500 motion-reduce:transition-none ${
                  isActive ? "text-brass-dark" : "text-ink-dark"
                }`}
              >
                {entry.stamp}
              </span>

              <p className="font-body text-base md:text-lg leading-relaxed text-ink-dark">
                {entry.text}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
