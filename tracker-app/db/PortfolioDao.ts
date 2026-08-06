import { getDb } from "./client.ts";
import { type CurrentHolding, isCurrentHolding } from "./types.ts";

export interface IPortfolioDao {
  getCurrentHoldings(): CurrentHolding[];
  getHoldingBySymbol(symbol: string): CurrentHolding | undefined;
  getCashBalance(): number;
  getTotalDividends(): number;
  getDividendsByMonth(): { month: string; amount: number }[];
  getDividendContributors(): { symbol: string; name: string; total: number }[];
  getPortfolioPerformanceSeries(): {
    month: string;
    invested_capital: number;
  }[];
  getRealizedPnL(): number;
  getDividendsWithContributorsByMonth(): {
    month: string;
    amount: number;
    contributors: Record<string, number>;
  }[];
  getAssetDevelopmentSeries(symbol: string): {
    month: string;
    invested_capital: number;
    cumulative_dividends: number;
  }[];
}

export class PortfolioDao implements IPortfolioDao {
  getCurrentHoldings(): CurrentHolding[] {
    const db = getDb();
    const stmt = db.prepare(`
      SELECT 
        c.symbol, 
        a.name, 
        a.asset_class,
        c.total_shares, 
        c.avg_buy_in,
        m.close_price as market_price,
        (m.close_price - c.avg_buy_in) * c.total_shares as unrealized_pnl
      FROM current_holdings c
      LEFT JOIN assets a ON c.symbol = a.symbol
      LEFT JOIN market_data m ON c.symbol = m.symbol
      ORDER BY a.name ASC
    `);
    const results = stmt.all();
    if (!Array.isArray(results)) return [];
    return (results as unknown[]).filter(isCurrentHolding);
  }

  getHoldingBySymbol(symbol: string): CurrentHolding | undefined {
    const db = getDb();
    const stmt = db.prepare(`
      SELECT 
        c.symbol, 
        a.name, 
        a.asset_class,
        c.total_shares, 
        c.avg_buy_in,
        m.close_price as market_price,
        (m.close_price - c.avg_buy_in) * c.total_shares as unrealized_pnl
      FROM current_holdings c
      LEFT JOIN assets a ON c.symbol = a.symbol
      LEFT JOIN market_data m ON c.symbol = m.symbol
      WHERE c.symbol = ?
    `);
    const result = stmt.get(symbol);
    return isCurrentHolding(result) ? result : undefined;
  }

  getCashBalance(): number {
    const db = getDb();
    const stmt = db.prepare("SELECT SUM(amount) as balance FROM transactions");
    const result = stmt.get() as { balance: number | null } | undefined;
    return result?.balance || 0;
  }

  getTotalDividends(): number {
    const db = getDb();
    const stmt = db.prepare(
      "SELECT SUM(amount) as total FROM transactions WHERE type IN ('DIVIDEND', 'INTEREST_PAYMENT')",
    );
    const result = stmt.get() as { total: number | null } | undefined;
    return result?.total || 0;
  }

  getDividendsWithContributorsByMonth(): {
    month: string;
    amount: number;
    contributors: Record<string, number>;
  }[] {
    const db = getDb();
    const stmt = db.prepare(`
      SELECT 
        strftime('%Y-%m', t.datetime) as month,
        COALESCE(a.name, t.symbol) as name,
        SUM(t.amount) as amount
      FROM transactions t
      LEFT JOIN assets a ON t.symbol = a.symbol
      WHERE t.type IN ('DIVIDEND', 'INTEREST_PAYMENT') 
      GROUP BY month, name
      ORDER BY month ASC, amount DESC
    `);

    const results = stmt.all();
    if (!Array.isArray(results)) return [];

    const grouped: Record<
      string,
      { month: string; amount: number; contributors: Record<string, number> }
    > = {};

    for (const row of results as any[]) {
      if (!grouped[row.month]) {
        grouped[row.month] = { month: row.month, amount: 0, contributors: {} };
      }
      grouped[row.month].amount += row.amount;
      if (row.name) {
        grouped[row.month].contributors[row.name] = row.amount;
      }
    }

    return Object.values(grouped).sort((a, b) =>
      a.month.localeCompare(b.month)
    );
  }

  getDividendsByMonth(): { month: string; amount: number }[] {
    return this.getDividendsWithContributorsByMonth().map((d) => ({
      month: d.month,
      amount: d.amount,
    }));
  }

  getDividendContributors(): { symbol: string; name: string; total: number }[] {
    const db = getDb();
    const stmt = db.prepare(`
      SELECT 
        t.symbol, 
        a.name, 
        SUM(t.amount) as total 
      FROM transactions t
      LEFT JOIN assets a ON t.symbol = a.symbol
      WHERE t.type IN ('DIVIDEND', 'INTEREST_PAYMENT') 
      GROUP BY t.symbol 
      ORDER BY total DESC
    `);
    const results = stmt.all();
    if (!Array.isArray(results)) return [];
    return results as { symbol: string; name: string; total: number }[];
  }

  getPortfolioPerformanceSeries(): {
    month: string;
    invested_capital: number;
  }[] {
    const db = getDb();
    const stmt = db.prepare(`
      WITH monthly_net AS (
        SELECT 
          strftime('%Y-%m', datetime) as month,
          SUM(CASE WHEN type = 'BUY' THEN ABS(amount) WHEN type = 'SELL' THEN -amount ELSE 0 END) as net_investment
        FROM transactions
        WHERE type IN ('BUY', 'SELL')
        GROUP BY month
      )
      SELECT 
        month,
        SUM(net_investment) OVER (ORDER BY month ASC) as invested_capital
      FROM monthly_net
      ORDER BY month ASC
    `);
    const results = stmt.all();
    if (!Array.isArray(results)) return [];
    return results as { month: string; invested_capital: number }[];
  }

  getAssetDevelopmentSeries(symbol: string): {
    month: string;
    invested_capital: number;
    cumulative_dividends: number;
  }[] {
    const db = getDb();
    const stmt = db.prepare(`
      SELECT 
        strftime('%Y-%m', datetime) as month,
        type,
        amount
      FROM transactions
      WHERE symbol = ?
      ORDER BY datetime ASC
    `);
    const results = stmt.all(symbol) as {
      month: string;
      type: string;
      amount: number;
    }[];

    const monthlyData: Record<
      string,
      { month: string; net_investment: number; dividends: number }
    > = {};
    for (const tx of results) {
      if (!monthlyData[tx.month]) {
        monthlyData[tx.month] = {
          month: tx.month,
          net_investment: 0,
          dividends: 0,
        };
      }
      if (tx.type === "BUY") {
        monthlyData[tx.month].net_investment += Math.abs(tx.amount);
      } else if (tx.type === "SELL") {
        monthlyData[tx.month].net_investment -= tx.amount;
      } else if (tx.type === "DIVIDEND" || tx.type === "INTEREST_PAYMENT") {
        monthlyData[tx.month].dividends += tx.amount;
      }
    }

    const series = [];
    let cumCapital = 0;
    let cumDividends = 0;

    for (
      const data of Object.values(monthlyData).sort((a, b) =>
        a.month.localeCompare(b.month)
      )
    ) {
      cumCapital += data.net_investment;
      cumDividends += data.dividends;
      series.push({
        month: data.month,
        invested_capital: cumCapital,
        cumulative_dividends: cumDividends,
      });
    }

    return series;
  }

  getRealizedPnL(): number {
    const db = getDb();
    const stmt = db.prepare(
      "SELECT symbol, type, shares, amount FROM transactions WHERE type IN ('BUY', 'SELL') ORDER BY datetime ASC",
    );
    const results = stmt.all() as {
      symbol: string;
      type: string;
      shares: number;
      amount: number;
    }[];

    let totalRealizedPnL = 0;
    const positions: Record<string, { shares: number; costBasis: number }> = {};

    for (const tx of results) {
      if (!positions[tx.symbol]) {
        positions[tx.symbol] = { shares: 0, costBasis: 0 };
      }
      const pos = positions[tx.symbol];

      if (tx.type === "BUY") {
        const cost = Math.abs(tx.amount); // amount is negative for buys
        const newTotalCost = (pos.shares * pos.costBasis) + cost;
        pos.shares += tx.shares;
        pos.costBasis = pos.shares > 0 ? newTotalCost / pos.shares : 0;
      } else if (tx.type === "SELL") {
        const soldShares = Math.abs(tx.shares); // shares is negative for sells
        const saleProceeds = tx.amount; // positive for sells
        const costOfSoldShares = soldShares * pos.costBasis;
        const pnl = saleProceeds - costOfSoldShares;
        totalRealizedPnL += pnl;
        pos.shares -= soldShares;
      }
    }

    return totalRealizedPnL;
  }
}

export const portfolioDao = new PortfolioDao();
