"use client";

import { useEffect } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/src/redux/store";
import { getPremiumStatus } from "@/src/utils/premium";

const AD_FREE_CLASS = "naijup-ad-free";
const AD_FREE_KEY = "naijup:ad-free";

/**
 * The AdSense tag is in the server HTML (app/layout.tsx), and an inline script
 * there pauses ad requests for logged-in readers before it loads. This decides
 * once the user has rehydrated: Premium readers stay paused (and the
 * `naijup-ad-free` class hides any unit already placed); everyone else is
 * resumed. Logged-out visitors are never paused.
 */
function setAdFree(adFree: boolean) {
  const w = window as any;
  w.adsbygoogle = w.adsbygoogle || [];
  w.adsbygoogle.pauseAdRequests = adFree ? 1 : 0;
  document.documentElement.classList.toggle(AD_FREE_CLASS, adFree);
  try {
    if (adFree) localStorage.setItem(AD_FREE_KEY, "1");
    else localStorage.removeItem(AD_FREE_KEY);
  } catch {}
}

export default function AdSense() {
  const rehydrated = useSelector((state: RootState) => Boolean((state as any)._persist?.rehydrated));
  const token = useSelector((state: RootState) => state.user?.token);

  useEffect(() => {
    if (!rehydrated) return;
    if (!token) {
      setAdFree(false);
      return;
    }
    let cancelled = false;
    getPremiumStatus(token)
      .then((status) => !cancelled && setAdFree(Boolean(status.is_premium)))
      .catch(() => !cancelled && setAdFree(false));
    return () => {
      cancelled = true;
    };
  }, [rehydrated, token]);

  return null;
}
