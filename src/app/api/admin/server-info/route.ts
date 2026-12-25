import { apiFetch } from "@/src/utils/apiFetch";
import { NextRequest, NextResponse } from "next/server";
import os from "node:os";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const apiBaseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://api.naijup.ng/api/";

/**
 * Master-author only. The backend's super overview endpoint enforces the master
 * email allowlist, so a 200 from it with the caller's token proves access.
 */
async function verifyMasterAuthor(token: string) {
  const started = Date.now();
  try {
    const res = await apiFetch(`${apiBaseUrl}v1/admin/author/super/overview/`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    return { ok: res.ok, status: res.status, latencyMs: Date.now() - started };
  } catch {
    return { ok: false, status: 502, latencyMs: Date.now() - started };
  }
}

export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token) {
    return NextResponse.json({ detail: "Authentication required." }, { status: 401 });
  }

  const check = await verifyMasterAuthor(token);
  if (!check.ok) {
    const status = check.status === 401 ? 401 : check.status === 502 ? 502 : 403;
    return NextResponse.json(
      { detail: status === 502 ? "Could not reach the API to verify access." : "Master author access only." },
      { status, headers: { "Cache-Control": "no-store" } }
    );
  }

  const env = process.env;
  const mem = process.memoryUsage();
  const toMb = (n: number) => Math.round((n / 1024 / 1024) * 10) / 10;

  const body = {
    vercel: {
      onVercel: env.VERCEL === "1",
      environment: env.VERCEL_ENV || env.NODE_ENV || "unknown",
      region: env.VERCEL_REGION || null,
      url: env.VERCEL_URL || null,
      branchUrl: env.VERCEL_BRANCH_URL || null,
      productionUrl: env.VERCEL_PROJECT_PRODUCTION_URL || null,
      deploymentId: env.VERCEL_DEPLOYMENT_ID || null,
    },
    git: {
      provider: env.VERCEL_GIT_PROVIDER || null,
      repo:
        env.VERCEL_GIT_REPO_OWNER && env.VERCEL_GIT_REPO_SLUG
          ? `${env.VERCEL_GIT_REPO_OWNER}/${env.VERCEL_GIT_REPO_SLUG}`
          : null,
      branch: env.VERCEL_GIT_COMMIT_REF || null,
      commitSha: env.VERCEL_GIT_COMMIT_SHA || null,
      commitMessage: env.VERCEL_GIT_COMMIT_MESSAGE || null,
      commitAuthor: env.VERCEL_GIT_COMMIT_AUTHOR_LOGIN || env.VERCEL_GIT_COMMIT_AUTHOR_NAME || null,
    },
    runtime: {
      node: process.version,
      platform: `${process.platform} ${process.arch}`,
      cpus: os.cpus().length,
      memoryRssMb: toMb(mem.rss),
      heapUsedMb: toMb(mem.heapUsed),
      heapTotalMb: toMb(mem.heapTotal),
      uptimeSec: Math.round(process.uptime()),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      serverTime: new Date().toISOString(),
    },
    backend: {
      baseUrl: apiBaseUrl,
      reachable: true,
      latencyMs: check.latencyMs,
    },
  };

  return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
}
