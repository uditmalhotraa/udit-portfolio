import { useState, useEffect, useSyncExternalStore } from "react";

const indiaTimeZones = new Set(["Asia/Kolkata", "Asia/Calcutta"]);

// The prerendered page uses the worldwide storefront until the browser takes over.
const subscribeToTimeZone = () => () => {};
const getPrerenderedTimeZoneIsIndia = () => false;
const getBrowserTimeZoneIsIndia = () =>
  indiaTimeZones.has(Intl.DateTimeFormat().resolvedOptions().timeZone);

async function lookupCountry(url, readCountry) {
  try {
    const response = await fetch(url, {
      referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return null;

    const code = (await readCountry(response))?.trim().toUpperCase();
    return /^[A-Z]{2}$/.test(code) ? code : null;
  } catch {
    return null;
  }
}

export function useUserCountry() {
  const [isIndia, setIsIndia] = useState(null);
  const timeZoneIsIndia = useSyncExternalStore(
    subscribeToTimeZone,
    getBrowserTimeZoneIsIndia,
    getPrerenderedTimeZoneIsIndia,
  );

  useEffect(() => {
    let cancelled = false;

    async function detectCountry() {
      const country = await lookupCountry("https://ipapi.co/country/", (response) =>
        response.text(),
      );
      if (cancelled) return;

      const detectedCountry = country ?? await lookupCountry(
        "https://ipapi.co/json/",
        async (response) => {
          const data = await response.json();
          return data?.country_code;
        },
      );

      if (!cancelled && detectedCountry) setIsIndia(detectedCountry === "IN");
    }

    detectCountry();
    return () => {
      cancelled = true;
    };
  }, []);

  return isIndia ?? timeZoneIsIndia;
}
