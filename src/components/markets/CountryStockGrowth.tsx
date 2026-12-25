import { Globe2 } from "lucide-react";
import { getCountryGrowth } from "@/src/app/market/marketData";
import ChangeText from "./ChangeText";
import MarketCard from "./MarketCard";

const CountryStockGrowth = async () => {
  const data = await getCountryGrowth();
  if (!data?.countries?.length) return null;

  return (
    <MarketCard
      title="Stock Market Growth by Country"
      icon={<Globe2 className="w-5 h-5 text-emerald-600" />}
      subtitle="Yearly · US dollars"
    >
      <table className="w-full text-left text-sm text-dark dark:text-light">
        <thead className="border-b border-slate-200 text-xs text-gray-500 dark:border-slate-800 dark:text-light/70">
          <tr>
            <th scope="col" className="py-2 font-medium">Country</th>
            <th scope="col" className="py-2 text-right font-medium">Year</th>
            <th scope="col" className="py-2 text-right font-medium">Change</th>
            <th scope="col" className="py-2 text-right font-medium">Year before</th>
          </tr>
        </thead>
        <tbody>
          {data.countries.map((item) => (
            <tr
              key={item.code}
              className={`border-b border-slate-100 dark:border-slate-900 ${
                item.code === "NGA" ? "bg-emerald-50 dark:bg-emerald-950/40" : ""
              }`}
            >
              <th scope="row" className="py-2 pl-2 font-medium">{item.name}</th>
              <td className="py-2 text-right tabular-nums">{item.year}</td>
              <td className="py-2 text-right"><ChangeText value={item.growth} /></td>
              <td className="py-2 pr-2 text-right"><ChangeText value={item.previous} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-xs text-gray-500 dark:text-light/60">
        S&amp;P Global Equity Indices, measured in US dollars, so currency moves are included. Source:{" "}
        <a
          href="https://data.worldbank.org/indicator/CM.MKT.INDX.ZG"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-accent"
        >
          The World Bank, World Development Indicators
        </a>{" "}
        (S&amp;P Dow Jones Indices),{" "}
        <a
          href="https://creativecommons.org/licenses/by/4.0/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-accent"
        >
          CC BY 4.0
        </a>
        . Figures rounded.
      </p>
    </MarketCard>
  );
};

export default CountryStockGrowth;
