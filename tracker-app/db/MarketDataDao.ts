import { getDb } from "./client.ts";

export interface MarketData {
  symbol: string;
  close_price: number;
  date: string;
  updated_at: string;
}

export interface IMarketDataDao {
  getLatestPrice(symbol: string): MarketData | undefined;
  savePrice(symbol: string, close_price: number, date: string): void;
}

export class MarketDataDao implements IMarketDataDao {
  getLatestPrice(symbol: string): MarketData | undefined {
    const db = getDb();
    const stmt = db.prepare("SELECT * FROM market_data WHERE symbol = ?");
    const result = stmt.get(symbol);
    return result as MarketData | undefined;
  }

  savePrice(symbol: string, close_price: number, date: string): void {
    const db = getDb();
    const now = new Date().toISOString();
    const stmt = db.prepare(`
      INSERT INTO market_data (symbol, close_price, date, updated_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(symbol) DO UPDATE SET 
        close_price = excluded.close_price,
        date = excluded.date,
        updated_at = excluded.updated_at
    `);
    stmt.run(symbol, close_price, date, now);
  }
}

export const marketDataDao = new MarketDataDao();
