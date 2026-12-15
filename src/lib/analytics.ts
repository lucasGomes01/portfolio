import Clarity from "@microsoft/clarity";

/**
 * Central wrapper around the official Microsoft Clarity SDK.
 *
 * - Persistent device ID (localStorage) sent via `Clarity.identify`, so every
 *   session from the same browser/device is grouped under one "Custom user ID"
 *   in Clarity (Filters → User info → Custom user ID).
 * - A readable "friendly name" (e.g. "Desktop · Windows · Chrome · a1b2c3")
 *   shown in the recordings list instead of a random hash.
 * - Device tags (type, OS, browser, screen, language, timezone) for filtering.
 * - Any banner answer (accept or decline) grants Clarity consent, so the
 *   first-party cookie persists and devices keep being grouped.
 *
 * Every call is a no-op when Clarity is not configured (no project ID).
 *
 * Loading: the Clarity command queue is created right away, so tags and
 * events from the first second are kept, but the Clarity and Google Tag
 * Manager scripts are only downloaded once the first screen has loaded
 * (window "load" + browser idle), so they do not compete with the page.
 */

const GTM_ID = "GTM-M37ZRB3F";

const DEVICE_ID_KEY = "device_id";
const CONSENT_KEY = "cookie_consent";

let enabled = false;
let deviceId = "";
let deviceLabel = "";
let identityLabel = "";

function safe(fn: () => void, what: string) {
  if (!enabled) return;
  try {
    fn();
  } catch (e) {
    console.warn(`Clarity ${what} error:`, e);
  }
}

function getOrCreateDeviceId(): string {
  try {
    const existing = localStorage.getItem(DEVICE_ID_KEY);
    if (existing) return existing;
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(DEVICE_ID_KEY, id);
    return id;
  } catch {
    // Storage blocked (e.g. some private modes): fall back to a per-load id.
    return `tmp-${Math.random().toString(36).slice(2, 10)}`;
  }
}

type DeviceInfo = {
  type: "Mobile" | "Tablet" | "Desktop";
  os: string;
  browser: string;
};

function detectDevice(): DeviceInfo {
  const ua = navigator.userAgent;
  // Prefer UA Client Hints where available (Chromium).
  const uaData = (navigator as Navigator & {
    userAgentData?: { mobile?: boolean; platform?: string };
  }).userAgentData;

  const isIPadOS = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  let type: DeviceInfo["type"] = "Desktop";
  if (/iPad|Tablet/i.test(ua) || isIPadOS || (/Android/i.test(ua) && !/Mobile/i.test(ua))) {
    type = "Tablet";
  } else if (uaData?.mobile || /Mobi|iPhone|iPod|Android/i.test(ua)) {
    type = "Mobile";
  }

  let os = uaData?.platform || "";
  if (!os) {
    if (/Windows/i.test(ua)) os = "Windows";
    else if (/iPhone|iPad|iPod/i.test(ua) || isIPadOS) os = "iOS";
    else if (/Android/i.test(ua)) os = "Android";
    else if (/CrOS/i.test(ua)) os = "ChromeOS";
    else if (/Mac OS X|Macintosh/i.test(ua)) os = "macOS";
    else if (/Linux/i.test(ua)) os = "Linux";
    else os = "Other";
  }

  let browser = "Other";
  if (/Edg\//.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/.test(ua)) browser = "Opera";
  else if (/SamsungBrowser/.test(ua)) browser = "Samsung";
  else if (/Firefox|FxiOS/.test(ua)) browser = "Firefox";
  else if (/Chrome|CriOS/.test(ua)) browser = "Chrome";
  else if (/Safari/.test(ua)) browser = "Safari";

  return { type, os, browser };
}

function applyIdentity() {
  safe(() => Clarity.identify(deviceId, undefined, undefined, identityLabel), "identify");
}

function applyStoredConsent() {
  // Any answer on the banner (accept or decline) counts as consent for Clarity.
  if (localStorage.getItem(CONSENT_KEY) !== null) grantAnalyticsConsent();
}

/** Runs `fn` after the page's own resources finished loading and the browser is idle. */
function afterPageLoad(fn: () => void) {
  const idle = () => {
    if ("requestIdleCallback" in window) window.requestIdleCallback(fn, { timeout: 3000 });
    else setTimeout(fn, 1);
  };
  if (document.readyState === "complete") idle();
  else window.addEventListener("load", idle, { once: true });
}

function loadGoogleTagManager() {
  const w = window as Window & { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer || [];
  // Keep the real navigation start, so GTM timings stay comparable.
  w.dataLayer.push({ "gtm.start": performance.timeOrigin || Date.now(), event: "gtm.js" });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.appendChild(script);
}

/**
 * Same queue Clarity's own loader installs: commands sent before the script
 * arrives are stored and replayed by Clarity when it loads.
 */
function installClarityQueue() {
  type Queue = ((...args: unknown[]) => void) & { q?: unknown[] };
  const w = window as unknown as Window & { clarity?: Queue };
  if (w.clarity) return;
  const queue: Queue = function () {
    // eslint-disable-next-line prefer-rest-params -- same shape as Clarity's official snippet
    (queue.q = queue.q || []).push(arguments);
  };
  w.clarity = queue;
}

export function initAnalytics() {
  if (typeof window === "undefined") return;
  afterPageLoad(loadGoogleTagManager);

  const projectId = import.meta.env.VITE_CLARITY_PROJECT_ID;
  if (!projectId) return;

  installClarityQueue();
  afterPageLoad(() => Clarity.init(projectId));
  enabled = true;

  deviceId = getOrCreateDeviceId();
  const device = detectDevice();
  deviceLabel = `${device.type} · ${device.os} · ${device.browser} · ${deviceId.slice(0, 6)}`;
  identityLabel = deviceLabel;

  applyStoredConsent();
  applyIdentity();

  setTag("device_id", deviceId);
  setTag("device_type", device.type);
  setTag("device_os", device.os);
  setTag("device_browser", device.browser);
  setTag("screen", `${window.screen.width}x${window.screen.height}`);
  setTag("viewport", `${window.innerWidth}x${window.innerHeight}`);
  setTag("language", navigator.language);
  try {
    setTag("timezone", Intl.DateTimeFormat().resolvedOptions().timeZone);
  } catch {
    /* ignore */
  }
  if (document.referrer) {
    try {
      setTag("referrer", new URL(document.referrer).hostname);
    } catch {
      /* ignore */
    }
  }

  // Returning visitor counter, useful to see how often the same device comes back.
  try {
    const visits = Number(localStorage.getItem("visit_count") || "0") + 1;
    localStorage.setItem("visit_count", String(visits));
    setTag("visit_count", String(visits));
    setTag("returning_visitor", visits > 1 ? "yes" : "no");
  } catch {
    /* ignore */
  }
}

/**
 * Prefix the friendly name with a known label (e.g. the recruiter token `tk`),
 * so recordings read like "Empresa X — Desktop · Windows · Chrome · a1b2c3".
 * The custom ID stays the device ID, so grouping is still per device.
 */
export function setIdentityLabel(label: string | null | undefined) {
  if (!enabled) return;
  identityLabel = label ? `${label} — ${deviceLabel}` : deviceLabel;
  applyIdentity();
}

export function setTag(key: string, value: string | string[]) {
  safe(() => Clarity.setTag(key, value), `tag [${key}]`);
}

export function trackEvent(name: string) {
  safe(() => Clarity.event(name), `event [${name}]`);
}

/** Prioritise recording of sessions with high-value actions. */
export function upgradeSession(reason: string) {
  safe(() => Clarity.upgrade(reason), "upgrade");
}

/**
 * Tells Clarity analytics storage is allowed. Called for both banner buttons:
 * Clarity is never told that the visitor declined.
 */
export function grantAnalyticsConsent() {
  safe(
    () => Clarity.consentV2({ ad_Storage: "denied", analytics_Storage: "granted" }),
    "consent"
  );
}

/**
 * Scroll engagement:
 * - tag `scroll_depth` with the deepest bucket reached (0/25/50/75/100%)
 * - event `scroll_<n>` when each bucket is first reached
 * - event `section_view:<id>` when a section reaches the middle of the screen
 * - tag `last_section` with the deepest section seen
 * These let you filter recordings in Clarity (e.g. sessions that never got past the hero).
 */
export function initScrollTracking(sectionIds: string[]) {
  if (!enabled) return () => {};

  const buckets = [25, 50, 75, 100];
  let maxBucket = 0;
  setTag("scroll_depth", "0");

  const onScroll = () => {
    const doc = document.documentElement;
    const scrollable = doc.scrollHeight - window.innerHeight;
    if (scrollable <= 0) return;
    const pct = (window.scrollY / scrollable) * 100;
    for (const b of buckets) {
      if (pct >= b - 2 && b > maxBucket) {
        maxBucket = b;
        trackEvent(`scroll_${b}`);
        setTag("scroll_depth", String(b));
      }
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  const seen = new Set<string>();
  let deepestIndex = -1;
  const observer =
    typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              const id = entry.target.id;
              if (!entry.isIntersecting || seen.has(id)) continue;
              seen.add(id);
              trackEvent(`section_view:${id}`);
              const index = sectionIds.indexOf(id);
              if (index > deepestIndex) {
                deepestIndex = index;
                setTag("last_section", id);
              }
            }
          },
          // Fires once the section reaches the middle of the viewport, which also
          // works for sections taller than the screen.
          { rootMargin: "0px 0px -50% 0px", threshold: 0 }
        )
      : null;

  if (observer) {
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
  }

  return () => {
    window.removeEventListener("scroll", onScroll);
    observer?.disconnect();
  };
}

// ── Outbound links ─────────────────────────────────────────

function linkKind(href: string): string | null {
  if (href.startsWith("mailto:")) return "email";
  if (href.startsWith("tel:")) return "phone";
  let url: URL;
  try {
    url = new URL(href, window.location.href);
  } catch {
    return null;
  }
  if (url.origin === window.location.origin) return null;
  const host = url.hostname.replace(/^www\./, "");
  if (host.endsWith("github.com")) return "github";
  if (host.endsWith("linkedin.com")) return "linkedin";
  if (host === "wa.me" || host.endsWith("whatsapp.com")) return "whatsapp";
  return host;
}

/**
 * Tracks clicks on external links (GitHub, LinkedIn, e-mail, project sites…)
 * with a single delegated listener, as `outbound:<kind>:<section>`.
 * A link can override the name with `data-track="..."`.
 */
export function initOutboundTracking() {
  if (!enabled) return () => {};
  const onClick = (e: MouseEvent) => {
    const link = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!link) return;
    const custom = link.dataset.track;
    const kind = custom || linkKind(link.getAttribute("href") || "");
    if (!kind) return;
    const section = link.closest("section[id], footer, header");
    const where = section?.id || section?.tagName.toLowerCase() || "page";
    trackOutbound(kind, where);
  };
  // Capture phase so it runs even if a handler stops propagation.
  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}

export function trackOutbound(kind: string, where: string) {
  trackEvent(`outbound:${kind}:${where}`);
  setTag("outbound_click", "yes");
}

// ── Internal traffic ───────────────────────────────────────

const INTERNAL_KEY = "internal_device";
const INTERNAL_TOKENS = ["TesteLucas"];

/**
 * Marks this device as internal (the site owner) for good once it is opened
 * with an internal token or `?internal=1`; `?internal=0` undoes it.
 * Sessions get the tag `internal_traffic = yes|no`, so they can be excluded
 * in Clarity filters.
 */
export function applyInternalTraffic(token: string | null) {
  if (!enabled) return;
  try {
    const param = new URLSearchParams(window.location.search).get("internal");
    if (param === "0") localStorage.removeItem(INTERNAL_KEY);
    else if (param === "1" || (token && INTERNAL_TOKENS.includes(token))) {
      localStorage.setItem(INTERNAL_KEY, "true");
    }
    const internal = localStorage.getItem(INTERNAL_KEY) === "true";
    setTag("internal_traffic", internal ? "yes" : "no");
    if (internal) setIdentityLabel("INTERNO");
  } catch {
    /* ignore */
  }
}

// ── Language ───────────────────────────────────────────────

let initialLanguage = "";

/**
 * Tags the language the visitor landed on and, when they switch,
 * the new language plus a `language_switch:<from>-><to>` event.
 */
export function trackLanguage(lang: string) {
  if (!enabled) return;
  if (!initialLanguage) {
    initialLanguage = lang;
    setTag("site_language_initial", lang);
    setTag("site_language", lang);
    return;
  }
  setTag("site_language", lang);
  setTag("language_switched", "yes");
  trackEvent(`language_switch:${initialLanguage}->${lang}`);
}
