import { Head } from "fresh/runtime";
import { define } from "../utils.ts";
import InteractiveAssetTable from "../islands/InteractiveAssetTable.tsx";
import AllocationChart from "../islands/AllocationChart.tsx";
import PerformanceChart from "../islands/PerformanceChart.tsx";
import DividendsChart from "../islands/DividendsChart.tsx";
import { portfolioDao, transactionDao } from "../db/index.ts";
import { GlassCard } from "../components/GlassCard.tsx";
import { MetricCard } from "../components/MetricCard.tsx";
import { RecentActivityList } from "../components/RecentActivityList.tsx";

export default define.page(function Home(ctx) {
  const { t } = ctx.state;

  const cashBalance = portfolioDao.getCashBalance();
  const currentHoldings = portfolioDao.getCurrentHoldings();
  const recentTransactions = transactionDao.getRecentTransactions(3); // Reduced from 5 to 3
  const totalDividends = portfolioDao.getTotalDividends();
  const realizedPnL = portfolioDao.getRealizedPnL();

  const dividends = portfolioDao.getDividendsWithContributorsByMonth();
  const performanceSeries = portfolioDao.getPortfolioPerformanceSeries();

  const totalPortfolioValue = currentHoldings.reduce(
    (sum, h) => sum + (h.total_shares * (h.market_price || h.avg_buy_in)),
    0,
  );
  const totalInvestedAmount = currentHoldings.reduce(
    (sum, h) => sum + (h.total_shares * h.avg_buy_in),
    0,
  );
  const totalUnrealizedPnL = currentHoldings.reduce(
    (sum, h) => sum + (h.unrealized_pnl || 0),
    0,
  );
  const totalWealth = cashBalance + totalPortfolioValue;

  const dividendYield = totalInvestedAmount > 0
    ? (totalDividends / totalInvestedAmount) * 100
    : 0;

  return (
    <div class="container">
      <Head>
        <title>{t("dashboard.title")}</title>
      </Head>
      <main>
        <div class="flex justify-between items-center mt-4 mb-8">
          <h1 class="text-3xl font-bold m-0">{t("dashboard.title")}</h1>
        </div>

        <GlassCard class="mt-4 mb-8 text-center py-10 relative overflow-hidden">
          <div class="relative z-10">
            <span class="text-secondary text-lg block mb-2 uppercase tracking-widest font-semibold">
              {t("dashboard.hero.total_wealth") || "Total Wealth"}
            </span>
            <span class="text-6xl font-bold text-primary tracking-tight" style="text-shadow: 0 0 40px rgba(99, 102, 241, 0.4);">
              €{totalWealth.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          {/* Subtle glowing orb inside the card for premium feel */}
          <div class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[var(--accent-purple)] rounded-full mix-blend-screen filter blur-[100px] opacity-20 pointer-events-none"></div>
        </GlassCard>

        <GlassCard class="mt-4">
          <div class="metric-grid">
            <MetricCard
              title={t("dashboard.hero.total_cash")}
              value={`€${cashBalance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            />
            <MetricCard
              title={t("dashboard.hero.total_portfolio")}
              value={`€${totalPortfolioValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            />
            <MetricCard
              title={t("dashboard.hero.unrealized_pnl")}
              value={`€${totalUnrealizedPnL.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              valueClass={totalUnrealizedPnL >= 0
                ? "text-positive"
                : "text-negative"}
            />
            <MetricCard
              title={t("dashboard.hero.realized_pnl") || "Realized P/L"}
              value={`€${realizedPnL.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              valueClass={realizedPnL >= 0 ? "text-positive" : "text-negative"}
            />
            <MetricCard
              title={t("dashboard.hero.total_dividends") || "Total Dividends"}
              value={`€${totalDividends.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              valueClass="text-positive"
            />
            <MetricCard
              title="Dividend Yield"
              value={`${dividendYield.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`}
              valueClass="text-neutral"
              tooltip="All-Time Yield on Cost"
            />
          </div>
        </GlassCard>

        {/* Chart Section 1: Portfolio Allocation & Performance */}
        <div class="flex flex-col md:flex-row gap-8 mt-8">
          <GlassCard class="flex-[1] min-w-[300px]">
            <AllocationChart holdings={currentHoldings} />
          </GlassCard>
          <GlassCard class="flex-[2] min-w-[300px]">
            <PerformanceChart series={performanceSeries} />
          </GlassCard>
        </div>

        {/* Chart Section 2: Dividends Analysis */}
        <div class="flex flex-col md:flex-row gap-8 mt-8">
          <GlassCard class="w-full">
            <DividendsChart dividends={dividends} />
          </GlassCard>
        </div>

        <div class="flex flex-col md:flex-row gap-8 mt-8">
          {/* Main Content: Holdings */}
          <GlassCard class="flex-[2] min-w-[300px]">
            <h2 class="mb-6">{t("dashboard.holdings.title") || "Holdings"}</h2>
            <InteractiveAssetTable
              holdings={currentHoldings}
              translations={{
                asset: t("table.asset"),
                shares: t("table.shares"),
                avg_buy_in: t("table.avg_buy_in"),
                current_price: t("table.current_price"),
                unrealized_pnl: t("table.unrealized_pnl"),
                action: t("table.action"),
              }}
            />
          </GlassCard>

          {/* Sidebar: Compact Activity Widget */}
          <GlassCard class="flex-[1] min-w-[300px]">
            <div class="flex justify-between items-center mb-6">
              <h2 class="m-0">{t("dashboard.recent_activity.title")}</h2>
              <a href="/activity" class="text-sm text-primary hover:underline">
                View All
              </a>
            </div>
            <RecentActivityList
              transactions={recentTransactions}
              emptyMessage="No recent activity"
            />
          </GlassCard>
        </div>
      </main>
    </div>
  );
});
