"use client";

import { useEffect, useState } from "react";
import { Cloud } from "lucide-react";

/** Shown on Cloudflare builds; Vercel builds show VercelServerInfo instead. */
const HOSTING_PLATFORM = "Cloudflare Workers (OpenNext)";

type Trace = { colo?: string; ip?: string };

/**
 * Super-admin indicator showing which hosting platform this deployment uses.
 * Also does a live check against Cloudflare's /cdn-cgi/trace endpoint to confirm
 * the request is actually being served through Cloudflare.
 */
export default function HostingBadge() {
  const [status, setStatus] = useState<"checking" | "live" | "unconfirmed">("checking");
  const [colo, setColo] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/cdn-cgi/trace", { cache: "no-store" })
      .then((res) => (res.ok ? res.text() : Promise.reject()))
      .then((text) => {
        const trace: Trace = Object.fromEntries(
          text
            .trim()
            .split("\n")
            .map((line) => line.split("=") as [string, string])
        );
        if (cancelled) return;
        setColo(trace.colo || "");
        setStatus("live");
      })
      .catch(() => !cancelled && setStatus("unconfirmed"));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4 dark:border-orange-900/50 dark:bg-orange-900/10">
      <Cloud size={20} className="text-orange-500" />
      <div className="flex-1">
        <p className="text-sm font-semibold text-gray-900 dark:text-light">Hosting: {HOSTING_PLATFORM}</p>
        <p className="text-xs text-gray-600 dark:text-light/60">
          {status === "checking" && "Checking Cloudflare edge…"}
          {status === "live" && `Confirmed serving via Cloudflare edge${colo ? ` (data center: ${colo})` : ""}.`}
          {status === "unconfirmed" &&
            "Built for Cloudflare, but the Cloudflare edge could not be confirmed (local dev or another host)."}
        </p>
      </div>
      <span
        className={`rounded-full px-3 py-1 text-xs font-semibold ${
          status === "live"
            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
            : status === "checking"
              ? "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-light/60"
              : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
        }`}
      >
        {status === "live" ? "Cloudflare ✓" : status === "checking" ? "Checking" : "Unconfirmed"}
      </span>
    </div>
  );
}
