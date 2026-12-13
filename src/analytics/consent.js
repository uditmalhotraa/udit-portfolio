const key = "udit-analytics-consent-v1";

function readChoice() {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function setupConsent(onChange) {
  const notice = document.createElement("section");
  notice.setAttribute("aria-label", "Analytics preferences");
  notice.className = "fixed inset-x-3 bottom-20 z-50 mx-auto max-w-md rounded-xl border border-rule-dark bg-panel-dark p-4 text-ink-dark shadow-container lg:inset-x-auto lg:bottom-4 lg:right-4";
  notice.innerHTML = `<p class="font-body text-base">Allow Google Analytics to measure page visits and book, social, and email link clicks? You can change your choice in Analytics preferences.</p>
    <div class="mt-3 flex items-center gap-4">
      <button type="button" data-choice="granted" class="rounded border border-field-dark px-3 py-2">Allow</button>
      <button type="button" data-choice="denied" class="rounded border border-field-dark px-3 py-2">Decline</button>
      <a class="underline" href="/privacy-policy/">Privacy policy</a>
    </div>`;
  document.body.append(notice);
  document.documentElement.dataset.analyticsAvailable = "true";

  let choice;
  let opener;
  function apply(value, restored = false) {
    choice = value === "granted" || value === "denied" ? value : null;
    notice.hidden = choice !== null;
    onChange(choice === "granted", restored);
  }
  apply(readChoice());
  notice.addEventListener("click", event => {
    const button = event.target.closest("button[data-choice]");
    if (!button) return;
    try {
      localStorage.setItem(key, button.dataset.choice);
    } catch {
      // The visitor's choice still applies for this document.
    }
    apply(button.dataset.choice);
    opener?.focus();
  });
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-analytics-preferences]");
    if (!button) return;
    opener = button;
    notice.hidden = false;
    (notice.querySelector(`[data-choice="${choice}"]`) || notice.querySelector("button")).focus();
  });
  window.addEventListener("storage", event => {
    if (event.key === key || event.key === null) apply(readChoice());
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) apply(readChoice(), true);
  });
}
