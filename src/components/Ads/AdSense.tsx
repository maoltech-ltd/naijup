"use client";

import { useEffect } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/src/redux/store";
import { getPremiumStatus } from "@/src/utils/premium";

const AD_FREE_CLASS = "naijup-ad-free";
const AD_FREE_KEY = "naijup:ad-free";

/**
 * The standard AdSense tag is in app/layout.tsx and runs on every page for
 * everyone. The one exception is here: readers with a paid subscription were
 * sold "Ad-free reading" (app/premium/page.tsx), so their ads are paused.
 * Staff without a subscription see ads like any other visitor.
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
      .then((status) => !cancelled && setAdFree(Boolean(status.is_subscribed)))
      .catch(() => !cancelled && setAdFree(false));
    return () => {
      cancelled = true;
    };
  }, [rehydrated, token]);

  return null;
}
