import { AnalyticsPreferences } from "./AnalyticsPreferences";
import social from "../data/social.json";

import IconInstagram from "./icons/IconInstagram";
import IconLinkedin from "./icons/IconLinkedin";

export const Footer = () => {
  const getSocialLogo = (socialName) => {
    switch (socialName) {
      case "Linkedin":
        return (
          <IconLinkedin className="h-9 w-9" aria-hidden="true" />
        );
      case "Instagram":
        return (
          <IconInstagram className="h-9 w-9" aria-hidden="true" />
        );
      default:
        break;
    }
  };
  return (
    <footer id="contact" tabIndex={-1} className="book-footer flex flex-col w-full">
      <div className="book-silk" aria-hidden="true" />
      <div className="flex flex-row justify-center gap-4 flex-wrap w-full h-auto mb-10">
        {social.map((socialData) => (
          <a
            key={socialData.socialIndex}
            className="book-social-link inline-flex items-center justify-center rounded-2xl border p-3 shadow-md"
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
        <p className="font-body text-md font-thin text-center text-ink-dark leading-relaxed">
          Name: Udit Malhotra
        </p>
        <p className="font-body text-md font-thin text-center text-ink-dark leading-relaxed">
          Email: <a href="mailto:uditmalhotra05@gmail.com">uditmalhotra05@gmail.com</a>
        </p>
      </div>
      <div className="flex flex-col w-full h-auto">
        <p className="font-body text-md font-thin text-center text-ink-dark leading-relaxed">
          Designed, developed, and owned by <br />
          Udit Malhotra
        </p>
      </div>
    </footer>
  );
};
