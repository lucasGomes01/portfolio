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
 */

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

export function initAnalytics() {
  const projectId = import.meta.env.VITE_CLARITY_PROJECT_ID;
  if (!projectId || typeof window === "undefined") return;

  Clarity.init(projectId);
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
