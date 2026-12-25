import { Building2 } from "lucide-react";
import MarketCard from "./MarketCard";

// Only exchanges TradingView lists as available in widgets: no NGX, and Hong Kong
// is index-only. https://www.tradingview.com/widget-docs/markets/
const config = {
  width: "100%",
  height: 560,
  colorTheme: "light",
  isTransparent: false,
  showSymbolLogo: true,
  locale: "en",
  symbolsGroups: [
    {
      name: "New York (NYSE)",
      symbols: [
        { name: "NYSE:JPM", displayName: "JPMorgan Chase" },
        { name: "NYSE:XOM", displayName: "Exxon Mobil" },
        { name: "NYSE:KO", displayName: "Coca-Cola" },
      ],
    },
    {
      name: "Nasdaq",
      symbols: [
        { name: "NASDAQ:AAPL", displayName: "Apple" },
        { name: "NASDAQ:MSFT", displayName: "Microsoft" },
        { name: "NASDAQ:NVDA", displayName: "Nvidia" },
      ],
    },
    {
      name: "Shanghai and Hong Kong (end of day)",
      symbols: [
        { name: "SSE:000001", displayName: "SSE Composite" },
        { name: "SSE:600519", displayName: "Kweichow Moutai" },
        { name: "SSE:601398", displayName: "ICBC" },
        { name: "HSI:HSI", displayName: "Hang Seng Index" },
      ],
    },
  ],
};

// TradingView's embed snippet with its attribution link, which must stay visible.
// Inside a lazy iframe it adds no script to our page and loads only near view.
// The widget renders blank without allow-same-origin; the sandbox still stops it
// from navigating the page away.
const snippet = `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>body{margin:0;font:12px sans-serif}.tradingview-widget-copyright{padding:6px;text-align:center}a{color:#1d4ed8}</style></head><body><div class="tradingview-widget-container"><div class="tradingview-widget-container__widget"></div><div class="tradingview-widget-copyright"><a href="https://www.tradingview.com/" rel="noopener nofollow" target="_blank">Track all markets on TradingView</a></div><script src="https://s3.tradingview.com/external-embedding/embed-widget-market-quotes.js" async>${JSON.stringify(config)}</script></div></body></html>`;

const WorldStocks = () => (
  <MarketCard title="World Stocks" icon={<Building2 className="w-5 h-5 text-emerald-600" />} subtitle="Delayed">
    <iframe
      title="World stock prices from TradingView"
      srcDoc={snippet}
      loading="lazy"
      sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
      className="h-[600px] w-full rounded border-0 bg-white"
    />
  </MarketCard>
);

export default WorldStocks;
