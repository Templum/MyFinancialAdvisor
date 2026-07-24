import { marketDataDao } from "../db/MarketDataDao.ts";

export async function fetchAndCacheMarketData(symbols: string[]) {
  const apiKey = Deno.env.get("EODHD_API_KEY");
  if (!apiKey) {
    console.warn(
      "EODHD_API_KEY not found in environment. Skipping market data fetch.",
    );
    return;
  }

  for (const symbol of symbols) {
    try {
      const cached = marketDataDao.getLatestPrice(symbol);
      if (
        cached && cached.updated_at && cached.close_price != null &&
        !isNaN(cached.close_price)
      ) {
        const lastUpdated = new Date(cached.updated_at).getTime();
        const now = Date.now();
        // Skip if updated within the last 4 hours (4 * 60 * 60 * 1000 ms)
        if (now - lastUpdated < 14400000) {
          continue;
        }
      }

      // Search EODHD by ISIN to find the ticker and price
      const response = await fetch(
        `https://eodhd.com/api/search/${symbol}?api_token=${apiKey}&fmt=json`,
      );
      if (!response.ok) {
        console.warn(
          `Failed to search data for ${symbol}: ${response.statusText}`,
        );
        continue;
      }
      const data = await response.json();

      if (Array.isArray(data) && data.length > 0) {
        // Prefer EUR listing, fallback to primary, fallback to first
        let bestMatch = data.find((d: any) =>
          d.Currency === "EUR" && d.previousClose
        );
        if (!bestMatch) {
          bestMatch = data.find((d: any) => d.isPrimary && d.previousClose) ||
            data.find((d: any) => d.previousClose);
        }

        if (bestMatch && bestMatch.previousClose) {
          const price = parseFloat(bestMatch.previousClose);
          const date = bestMatch.previousCloseDate ||
            new Date().toISOString().split("T")[0];
          marketDataDao.savePrice(symbol, price, date);
          console.log(`Updated price for ${symbol}: €${price}`);
        } else {
          console.log(`No valid price found for ${symbol} in search results.`);
        }
      }
    } catch (error) {
      console.error(`Error fetching data for ${symbol}:`, error);
    }
  }
}
