import { useEffect, useState } from "react";
import { applyInternalTraffic, setIdentityLabel, setTag as safeSetClarityTag, trackEvent, upgradeSession } from "../lib/analytics";

function setWithExpiry(key: string, value: string, ttlDays: number | null) {
  const now = new Date();
  const item = {
    value: value,
    expiry: ttlDays ? now.getTime() + ttlDays * 24 * 60 * 60 * 1000 : null,
  };
  localStorage.setItem(key, JSON.stringify(item));
}

function getWithExpiry(key: string) {
  const itemStr = localStorage.getItem(key);
  if (!itemStr) return null;
  let item: { value: string; expiry: number | null };
  try {
    item = JSON.parse(itemStr);
  } catch {
    localStorage.removeItem(key);
    return null;
  }
  const now = new Date();
  if (item.expiry && now.getTime() > item.expiry) {
    localStorage.removeItem(key);
    return null;
  }
  return item.value;
}

type CVRole = "backend" | "fullstack";

// ── CV Role detection ──────────────────────────────────────
function hasBackendParam(searchParams: URLSearchParams) {
  const roleParam = searchParams.get("role")?.toLowerCase();
  return (
    searchParams.has("BE") ||
    roleParam === "b" ||
    roleParam === "backend" ||
    roleParam === "be" ||
    searchParams.get("v")?.toLowerCase() === "be"
  );
}

function resolveRole(searchParams: URLSearchParams): CVRole {
  if (hasBackendParam(searchParams)) return "backend";
  return getWithExpiry("cv_role") === "backend" ? "backend" : "fullstack";
}

// useCVRole is used by several sections; tracking must run only once per page load.
let trackingDone = false;

export function useCVRole() {
  const [role] = useState<CVRole>(() => resolveRole(new URLSearchParams(window.location.search)));

  useEffect(() => {
    if (trackingDone) return;
    trackingDone = true;
    const searchParams = new URLSearchParams(window.location.search);

    if (hasBackendParam(searchParams)) setWithExpiry("cv_role", "backend", 5);
    safeSetClarityTag("cv_role", role);

    // ── UTM Source tracking ────────────────────────────────────
    const utmSource = searchParams.get("utm_source");
    const utmMedium = searchParams.get("utm_medium");
    const utmCampaign = searchParams.get("utm_campaign");

    if (utmSource) {
      safeSetClarityTag("utm_source", utmSource);
      sessionStorage.setItem("utm_source", utmSource);
    }
    if (utmMedium) {
      safeSetClarityTag("utm_medium", utmMedium);
      sessionStorage.setItem("utm_medium", utmMedium);
    }
    if (utmCampaign) {
      safeSetClarityTag("utm_campaign", utmCampaign);
      sessionStorage.setItem("utm_campaign", utmCampaign);
    }

    if (!utmSource) {
      const savedUtmSource = sessionStorage.getItem("utm_source");
      if (savedUtmSource) safeSetClarityTag("utm_source", savedUtmSource);
    }
    if (!utmMedium) {
      const savedUtmMedium = sessionStorage.getItem("utm_medium");
      if (savedUtmMedium) safeSetClarityTag("utm_medium", savedUtmMedium);
    }
    if (!utmCampaign) {
      const savedUtmCampaign = sessionStorage.getItem("utm_campaign");
      if (savedUtmCampaign) safeSetClarityTag("utm_campaign", savedUtmCampaign);
    }

    // ── Custom access token (tk) ───────────────────────────────
    const token = searchParams.get("tk");
    if (token) {
      const ttl = token === "TesteLucas" ? null : 5;
      setWithExpiry("cv_tk", token, ttl);
      safeSetClarityTag("cv_tk", token);
      setIdentityLabel(token);
      trackEvent(`token:${token}`);
      upgradeSession("token_visit");
    } else {
      const savedToken = getWithExpiry("cv_tk");
      if (savedToken) {
        safeSetClarityTag("cv_tk", savedToken);
        setIdentityLabel(savedToken);
      }
    }

    // Must run after the token label so "INTERNO" wins on the owner's device.
    applyInternalTraffic(token);
  }, [role]);

  const baseUrl = import.meta.env.BASE_URL || "/";
  const cleanBaseUrl = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  const cvPath = role === "backend" ? `${cleanBaseUrl}cv-backend.pdf` : `${cleanBaseUrl}cv-fullstack.pdf`;
  const cvFilename = role === "backend" ? "Curriculo_Lucas_Gomes_Backend.pdf" : "Curriculo_Lucas_Gomes_Fullstack.pdf";

  return { role, cvPath, cvFilename };
}
