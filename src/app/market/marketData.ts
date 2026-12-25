import { apiFetch } from "@/src/utils/apiFetch";
const apiBaseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://api.naijup.ng/api/";

export interface CountryGrowth {
  code: string;
  name: string;
  year: number;
  growth: number;
  previous: number | null;
}

export interface NgxPrice {
  ticker: string;
  name: string;
  price: number;
  change_pct: number | null;
  volume: number | null;
}

// Returns null on any error so a slow or missing feed hides its section instead
// of breaking the market page or the build.
async function getMarket<T>(path: string, revalidate: number): Promise<T | null> {
  try {
    const res = await apiFetch(`${apiBaseUrl}v1/market/${path}/`, {
      next: { revalidate },
      signal: AbortSignal.timeout(25000),
    });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

export const getCountryGrowth = () =>
  getMarket<{ countries: CountryGrowth[] }>("country-growth", 86400);

export const getNgxPrices = () =>
  getMarket<{ stocks: NgxPrice[]; fetched_at?: string }>("ngx-prices", 1800);
