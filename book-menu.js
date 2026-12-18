// Escape, outside taps and the close button use the browser's popover behavior.
function closeNavigation() {
  document.querySelector("#book-menu:popover-open")?.hidePopover();
}

document.addEventListener("click", event => {
  if (event.target.closest("#book-menu a[href]")) closeNavigation();
});
matchMedia("(max-width: 720px)").addEventListener("change", closeNavigation);
window.addEventListener("pagehide", closeNavigation);
