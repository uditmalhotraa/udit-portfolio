import { useSyncExternalStore } from "react";

const indiaTimeZones = new Set(["Asia/Kolkata", "Asia/Calcutta"]);

// The prerendered page uses the worldwide storefront until the browser takes over.
const subscribeToTimeZone = () => () => {};
const getPrerenderedTimeZoneIsIndia = () => false;
const getBrowserTimeZoneIsIndia = () =>
  indiaTimeZones.has(Intl.DateTimeFormat().resolvedOptions().timeZone);

export function useIndiaTimeZone() {
  return useSyncExternalStore(
    subscribeToTimeZone,
    getBrowserTimeZoneIsIndia,
    getPrerenderedTimeZoneIsIndia,
  );
}
