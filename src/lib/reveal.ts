/**
 * Tiny replacement for the AOS library: reveals elements marked with
 * `data-aos="fade-up|fade-down|fade-left|fade-right|zoom-in"` once, when
 * they scroll into view. Supports `data-aos-delay` and `data-aos-duration`
 * (ms). The animations themselves live in index.css.
 *
 * A scroll check (instead of IntersectionObserver alone) also reveals
 * elements that were jumped over, e.g. when a header link scrolls far down.
 */

const OFFSET = 120; // px the element must be inside the viewport, like AOS
const DEFAULT_DURATION = 1000;

export function initReveal(): () => void {
  const pending = new Set<HTMLElement>();

  const register = (el: HTMLElement) => {
    if (el.hasAttribute("data-aos-in") || pending.has(el)) return;
    const duration = Number(el.dataset.aosDuration) || DEFAULT_DURATION;
    const delay = Number(el.dataset.aosDelay) || 0;
    el.style.setProperty("--aos-duration", `${duration}ms`);
    el.style.setProperty("--aos-delay", `${delay}ms`);
    pending.add(el);
  };

  const scan = (root: ParentNode) => {
    if (root instanceof HTMLElement && root.dataset.aos !== undefined) register(root);
    root.querySelectorAll<HTMLElement>("[data-aos]").forEach(register);
  };

  const check = () => {
    const vh = window.innerHeight;
    for (const el of pending) {
      if (!el.isConnected) {
        pending.delete(el);
        continue;
      }
      const rect = el.getBoundingClientRect();
      // Inside the viewport (or short enough to be fully visible), or already scrolled past.
      if (rect.top < vh - Math.min(OFFSET, rect.height / 2) || rect.bottom < 0) {
        el.setAttribute("data-aos-in", "");
        pending.delete(el);
      }
    }
  };

  let frame = 0;
  const schedule = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      check();
    });
  };

  scan(document);
  // Wait one frame so the hidden state is painted before animating in.
  schedule();

  // Lazy sections (and anything rendered later) bring new elements.
  const mutations = new MutationObserver((records) => {
    for (const record of records) {
      record.addedNodes.forEach((node) => {
        if (node instanceof HTMLElement) scan(node);
      });
    }
    schedule();
  });
  mutations.observe(document.body, { childList: true, subtree: true });

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);

  return () => {
    mutations.disconnect();
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    cancelAnimationFrame(frame);
  };
}
