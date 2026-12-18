export function bindRolePrivacyEvents(
  conceal: () => void,
  page: Document = document,
  view: Window = window,
): () => void {
  const visibility = () => {
    if (page.visibilityState !== "visible") conceal();
  };
  page.addEventListener("visibilitychange", visibility);
  view.addEventListener("blur", conceal);
  view.addEventListener("pagehide", conceal);
  if (page.hidden) conceal();
  return () => {
    page.removeEventListener("visibilitychange", visibility);
    view.removeEventListener("blur", conceal);
    view.removeEventListener("pagehide", conceal);
  };
}
