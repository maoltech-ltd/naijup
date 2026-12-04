"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Server } from "lucide-react";

type ServerInfo = {
  vercel: {
    onVercel: boolean;
    environment: string;
    region: string | null;
    url: string | null;
    branchUrl: string | null;
    productionUrl: string | null;
    deploymentId: string | null;
  };
  git: {
    provider: string | null;
    repo: string | null;
    branch: string | null;
    commitSha: string | null;
    commitMessage: string | null;
    commitAuthor: string | null;
  };
  runtime: {
    node: string;
    platform: string;
    cpus: number;
    memoryRssMb: number;
    heapUsedMb: number;
    heapTotalMb: number;
    uptimeSec: number;
    timezone: string;
    serverTime: string;
  };
  backend: { baseUrl: string; reachable: boolean; latencyMs: number };
};

function formatUptime(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h ? `${h}h ${m}m` : m ? `${m}m ${s}s` : `${s}s`;
}

function Row({ label, value, mono }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 text-sm">
      <dt className="shrink-0 text-gray-500 dark:text-light/50">{label}</dt>
      <dd className={`min-w-0 break-all text-right text-gray-900 dark:text-light ${mono ? "font-mono text-xs" : ""}`}>
        {value ?? <span className="text-gray-400">—</span>}
      </dd>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
      <h4 className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-light/50">{title}</h4>
      <dl className="divide-y divide-gray-100 dark:divide-gray-800">{children}</dl>
    </div>
  );
}

/** Master-author panel showing the Vercel deployment and server runtime details. */
export default function VercelServerInfo({ token }: { token: string }) {
  const [info, setInfo] = useState<ServerInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/server-info", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.detail || `Request failed (${res.status}).`);
      setInfo(data as ServerInfo);
    } catch (e: any) {
      setError(e?.message || "Could not load server info.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) load();
  }, [token, load]);

  const env = info?.vercel.environment;
  const envBadge =
    env === "production"
      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
      : env === "preview"
        ? "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
        : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200";

  return (
    <div className="mt-8 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 font-semibold text-gray-900 dark:text-light">
          <Server size={18} className="text-emerald-600 dark:text-emerald-300" />
          Vercel server
          {env && <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${envBadge}`}>{env}</span>}
        </h3>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:border-emerald-600 disabled:opacity-50 dark:border-gray-700 dark:text-light"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      {!info && !error && <p className="mt-3 text-sm text-gray-500 dark:text-light/60">Loading server info…</p>}

      {info && (
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Card title="Deployment">
            <Row label="On Vercel" value={info.vercel.onVercel ? "Yes" : "No (local/other)"} />
            <Row label="Region" value={info.vercel.region} mono />
            <Row label="Deployment URL" value={info.vercel.url} mono />
            <Row label="Production URL" value={info.vercel.productionUrl} mono />
            <Row label="Deployment ID" value={info.vercel.deploymentId} mono />
          </Card>
          <Card title="Git">
            <Row label="Repo" value={info.git.repo} mono />
            <Row label="Branch" value={info.git.branch} mono />
            <Row label="Commit" value={info.git.commitSha?.slice(0, 7)} mono />
            <Row label="Message" value={info.git.commitMessage} />
            <Row label="Author" value={info.git.commitAuthor} />
          </Card>
          <Card title="Runtime">
            <Row label="Node" value={info.runtime.node} mono />
            <Row label="Platform" value={`${info.runtime.platform} · ${info.runtime.cpus} CPU`} mono />
            <Row label="Memory (RSS)" value={`${info.runtime.memoryRssMb} MB`} />
            <Row label="Heap" value={`${info.runtime.heapUsedMb} / ${info.runtime.heapTotalMb} MB`} />
            <Row label="Instance uptime" value={formatUptime(info.runtime.uptimeSec)} />
          </Card>
          <Card title="Backend API">
            <Row label="Base URL" value={info.backend.baseUrl} mono />
            <Row label="Status" value={info.backend.reachable ? "Reachable" : "Unreachable"} />
            <Row label="Latency" value={`${info.backend.latencyMs} ms`} />
            <Row label="Server time" value={new Date(info.runtime.serverTime).toLocaleString()} />
            <Row label="Timezone" value={info.runtime.timezone} />
          </Card>
        </div>
      )}
    </div>
  );
}
