"use client";

import { useEffect } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/src/redux/store";
import { getPremiumStatus } from "@/src/utils/premium";

const AD_FREE_CLASS = "naijup-ad-free";
const AD_FREE_KEY = "naijup:ad-free";

/**
 * The AdSense tag is in the server HTML (app/layout.tsx) and serves ads to
 * everyone straight away. Only a reader already known to be Premium (flag
 * saved here on an earlier visit) is paused before the tag loads.
 *
 * Once the user has rehydrated, this checks Premium status: Premium readers
 * (paid subscribers, staff and superusers, per the API's `is_premium`) get
 * ad requests paused and any placed unit hidden by the `naijup-ad-free`
 * class; everyone else, including when the check fails, keeps ads.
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
