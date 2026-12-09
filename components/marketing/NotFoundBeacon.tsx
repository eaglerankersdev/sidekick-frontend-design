"use client";

import { useEffect } from "react";

/** Reports the missing address (path only) once per page view, so the SEO team can add redirects. */
export function NotFoundBeacon() {
  useEffect(() => {
    const body = JSON.stringify({ path: window.location.pathname });
    if (!navigator.sendBeacon?.("/api/not-found", new Blob([body], { type: "application/json" })))
      fetch("/api/not-found", { method: "POST", body, keepalive: true }).catch(() => undefined);
  }, []);
  return null;
}
