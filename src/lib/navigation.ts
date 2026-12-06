import type { MouseEvent } from "react";

/**
 * Smoothly scrolls to a DOM element or page top via Lenis when available.
 */
export function scrollToTarget(
  target: HTMLElement | number,
  offset = -64,
): void {
  if (typeof window === "undefined") return;
  if (window.__marenLenis) {
    window.__marenLenis.scrollTo(
      target,
      typeof target === "number" ? undefined : { offset },
    );
    return;
  }
  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: "smooth" });
  } else {
    target.scrollIntoView({ behavior: "smooth" });
  }
}

/**
 * Handles section anchor links (`#materials`, `#interiors`, etc.) seamlessly:
 * scrolls directly on `/` and lets Next `<Link>` route home from other paths.
 */
export function handleHomeSectionClick(
  e: MouseEvent<HTMLAnchorElement>,
  pathname: string | null,
  sectionId: string,
  onHandled?: () => void,
): void {
  onHandled?.();
  if (pathname !== "/") return;
  const el = document.querySelector<HTMLElement>(sectionId);
  if (!el) return;
  e.preventDefault();
  scrollToTarget(el);
}

