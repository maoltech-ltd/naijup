import { LineChart } from "lucide-react";
import { getNgxPrices } from "@/src/app/market/marketData";
import ChangeText from "./ChangeText";
import MarketCard from "./MarketCard";

const formatTime = (iso: string) =>
  new Date(iso).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" });

const NgxPrices = async () => {
  const data = await getNgxPrices();
  if (!data?.stocks?.length) return null;

  return (
    <MarketCard
      title="NGX Share Prices"
      icon={<LineChart className="w-5 h-5 text-emerald-600" />}
      subtitle="Delayed · most traded"
    >
      <div className="max-h-[32rem] overflow-auto" tabIndex={0} role="region" aria-label="NGX share prices">
        <table className="w-full text-left text-sm text-dark dark:text-light">
          <thead className="sticky top-0 bg-white text-xs text-gray-500 dark:bg-slate-950 dark:text-light/70">
            <tr>
              <th scope="col" className="py-2 font-medium">Company</th>
              <th scope="col" className="py-2 text-right font-medium">Price</th>
              <th scope="col" className="py-2 text-right font-medium">Change</th>
              <th scope="col" className="hidden py-2 pr-2 text-right font-medium sm:table-cell">Volume</th>
            </tr>
          </thead>
          <tbody>
            {data.stocks.map((item) => (
              <tr key={item.ticker} className="border-t border-slate-100 dark:border-slate-900">
                <th scope="row" className="py-2 pr-3 font-normal">
                  <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    {item.ticker}
                  </span>
                  <span className="mt-1 block text-xs text-gray-500 dark:text-light/70">{item.name}</span>
                </th>
                <td className="py-2 text-right tabular-nums">
                  ₦{item.price.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
                <td className="py-2 pl-3 text-right"><ChangeText value={item.change_pct} digits={2} /></td>
                <td className="hidden py-2 pr-2 text-right tabular-nums sm:table-cell">
                  {item.volume?.toLocaleString("en-NG") ?? "n/a"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs text-gray-500 dark:text-light/60">
        <a href="https://mansaapi.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-accent">
          Data by MansaAPI
        </a>
        . Prices are delayed{data.fetched_at ? `, last collected ${formatTime(data.fetched_at)} (Lagos)` : ""}. Not
        investment advice.
      </p>
    </MarketCard>
  );
};

export default NgxPrices;
