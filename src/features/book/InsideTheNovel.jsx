import PropTypes from "prop-types";
import { useEffect, useRef } from "react";

const subjects = [
  ["Terrorism", "What turns a person toward violence?"],
  ["Soldiers", "What does duty ask of those who defend the airbase?"],
  ["Nations", "Who gains when conflict continues across borders?"],
  ["Civilians", "What happens to ordinary life when conflict comes close?"],
];
const emotions = ["Fear", "Courage", "Loss", "Sacrifice", "Victory"];

// The quarter-column centers align the wires with the cards at any desktop width.
const desktopWires = [
  "M125 0V24Q125 42 144 42H454Q474 42 474 62V100",
  "M375 0V13Q375 30 393 30H472Q490 30 490 50V100",
  "M625 0V13Q625 30 607 30H528Q510 30 510 50V100",
  "M875 0V24Q875 42 856 42H546Q526 42 526 62V100",
];
const mobileWires = [
  "M250 0V22Q250 45 300 45H430Q470 45 470 70V100",
  "M500 0V100",
  "M750 0V22Q750 45 700 45H570Q530 45 530 70V100",
];
const mobileMerge = [
  "M250 0V20Q250 50 300 50H455Q500 50 500 80V100",
  "M750 0V20Q750 50 700 50H545Q500 50 500 80V100",
];
const stem = ["M500 0V100"];

// Endpoints share the centers of the five equal-width pill columns.
function emotionBranches(staggered) {
  return emotions.map((_, index) => {
    const x = (index + 0.5) * 1000 / emotions.length;
    const end = staggered && index % 2 === 0 ? 60 : 100;
    return `M500 0C500 24 ${x} 8 ${x} 42V${end}`;
  });
}
const wideBranches = emotionBranches(false);
const narrowBranches = emotionBranches(true);

const phoneBranch = "M0 48H20Q32 48 32 60V100";
const phoneJunction = ["M32 0V100", "M0 48H20Q32 48 32 60"];
const phoneElbow = ["M1000 0V18Q1000 45 870 45H130Q0 45 0 72V100"];

function FlowWires({ className, paths, idPrefix = className, viewBox = "0 0 1000 100" }) {
  return <svg className={'book-wires ' + className} viewBox={viewBox}
    preserveAspectRatio="none" aria-hidden="true">
    {paths.map((d, index) => {
      const maskId = idPrefix + "-reveal-" + index;
      return <g key={d}>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="-12" y="-12" width="1024" height="124">
          <path className="book-wire-reveal" d={d} pathLength="100" />
        </mask>
        <path className="book-wire-track" d={d} />
        <path className="book-wire-ink" d={d} mask={`url(#${maskId})`} />
      </g>;
    })}
  </svg>;
}
FlowWires.propTypes = {
  className: PropTypes.string.isRequired,
  paths: PropTypes.arrayOf(PropTypes.string).isRequired,
  idPrefix: PropTypes.string,
  viewBox: PropTypes.string,
};

export function InsideTheNovel({ title }) {
  const sectionRef = useRef(null);
  useEffect(() => {
    const section = sectionRef.current;
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      section.classList.add("book-flow-revealed");
      observer.disconnect();
    });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return <section ref={sectionRef} id="inside-the-novel" className="book-flow" aria-labelledby="flow-title" tabIndex="-1">
    <h2 id="flow-title" className="book-flow-heading">Inside the novel</h2>
    <p className="book-flow-subtitle">Four perspectives. One shared human reality.</p>
    <div className="book-inputs">
      {subjects.map(([subject, question], index) => <div className="book-input-slot" key={subject}>
        <article className="book-input">
          <h3>{subject}</h3>
          <p>{question}</p>
        </article>
        <FlowWires className="book-phone-branch" idPrefix={`book-branch-${index}`}
          viewBox="0 0 40 100" paths={index === 0 ? [phoneBranch] : phoneJunction} />
      </div>)}
      <FlowWires className="book-mobile-merge" paths={mobileMerge} />
      <FlowWires className="book-mobile-stem" paths={stem} />
    </div>
    <FlowWires className="book-desktop-wires" paths={desktopWires} />
    <FlowWires className="book-mobile-wires" paths={mobileWires} />
    <FlowWires className="book-phone-elbow" paths={phoneElbow} />
    <div className="book-hub">{title}</div>
    <div className="book-outcomes">
      <FlowWires className="book-output-wire" paths={stem} />
      <FlowWires className="book-fan-wide" paths={wideBranches} />
      <FlowWires className="book-fan-narrow" paths={narrowBranches} />
      <ul className="book-chip-row" aria-label="Emotions and outcomes in the novel">
        {emotions.map(emotion => <li key={emotion}>{emotion}</li>)}
      </ul>
    </div>
  </section>;
}

InsideTheNovel.propTypes = { title: PropTypes.string.isRequired };
