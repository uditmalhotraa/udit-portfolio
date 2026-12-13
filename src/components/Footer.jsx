import { AnalyticsPreferences } from "./AnalyticsPreferences";
import social from "../data/social.json";

import IconInstagram from "./icons/IconInstagram";
import IconLinkedin from "./icons/IconLinkedin";

export const Footer = () => {
  const getSocialLogo = (socialName) => {
    switch (socialName) {
      case "Linkedin":
        return (
          <IconLinkedin className="w-[36px] h-[36px] fill-ink-dark group-hover:fill-brass-dark" />
        );
      case "Instagram":
        return (
          <IconInstagram className="w-[36px] h-[36px] fill-ink-dark group-hover:fill-brass-dark" />
        );
      default:
        break;
    }
  };
  return (
    <footer className="flex flex-col w-full">
      <div className="flex flex-row justify-center gap-4 flex-wrap w-full h-auto mb-10">
        {social.map((socialData) => (
          <a
            key={socialData.socialIndex}
            className="flex flex-col justify-center items-center group shadow-md rounded-2xl w-auto h-auto p-3 cursor-pointer border border-rule-dark hover:border-brass-dark backdrop-blur-sm bg-panel-dark hover:bg-panel-dark/[0.05]"
            href={socialData.link}
            aria-label={`Udit Malhotra on ${socialData.name}`}
          >
            {getSocialLogo(socialData.name)}
          </a>
        ))}
      </div>
      <div className="flex flex-col justify-center lg:flex-row lg:gap-x-5 gap-y-3 w-full h-auto mb-5">
        <a
          href="/terms-and-conditions/"
          className="font-body text-base font-thin text-center text-ink-dark leading-relaxed underline cursor-pointer"
        >
          Terms & Conditions
        </a>
        <a
          href="/privacy-policy/"
          className="font-body text-base font-thin text-center text-ink-dark leading-relaxed underline cursor-pointer"
        >
          Privacy Policy
        </a>
        <AnalyticsPreferences />
      </div>
      <div className="flex flex-col w-full h-auto gap-2 mb-2">
        <p className="font-body text-md font-thin text-center opacity-75 text-ink-dark leading-relaxed">
          Name: Udit Malhotra
        </p>
        <p className="font-body text-md font-thin text-center opacity-75 text-ink-dark leading-relaxed">
          Email: <a href="mailto:uditmalhotra05@gmail.com">uditmalhotra05@gmail.com</a>
        </p>
      </div>
      <div className="flex flex-col w-full h-auto">
        <p className="font-body text-md font-thin text-center opacity-75 text-ink-dark leading-relaxed">
          Designed, developed, and owned by <br />
          Udit Malhotra
        </p>
      </div>
    </footer>
  );
};
