/** Keep focused inputs visible above the mobile keyboard. */
let lastScrollTarget: HTMLElement | null = null;

function scrollElementIntoView(target: HTMLElement) {
  window.requestAnimationFrame(() => {
    target.scrollIntoView({ block: "center", behavior: "smooth" });
  });
}

export function scrollFocusedFieldIntoView(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return;
  if (!/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
  lastScrollTarget = target;
  scrollElementIntoView(target);
}

if (typeof window !== "undefined") {
  const onVisualViewportChange = () => {
    const active = document.activeElement;
    if (active instanceof HTMLElement && active === lastScrollTarget) {
      scrollElementIntoView(active);
    }
  };
  window.visualViewport?.addEventListener("resize", onVisualViewportChange);
  window.visualViewport?.addEventListener("scroll", onVisualViewportChange);
}