import { Head } from "fresh/runtime";
import { define } from "../utils.ts";
import { GlassCard } from "../components/GlassCard.tsx";
import { MetricCard } from "../components/MetricCard.tsx";
import { portfolioDao } from "../db/index.ts";
import PerformanceChart from "../islands/PerformanceChart.tsx";
import DividendsChart from "../islands/DividendsChart.tsx";

export default define.page(function Analytics(ctx) {
  const { t } = ctx.state;
  const dividends = portfolioDao.getDividendsWithContributorsByMonth();
  const performanceSeries = portfolioDao.getPortfolioPerformanceSeries();
  const totalDividends = portfolioDao.getTotalDividends();

  // Calculate Dividends Last Month (last entry in the array)
  const lastMonthDividend = dividends.length > 0
    ? dividends[dividends.length - 1].amount
    : 0;
  const lastMonthLabel = dividends.length > 0
    ? dividends[dividends.length - 1].month
    : "N/A";

  // Get Best & Worst Performer based on % Return
  const holdings = portfolioDao.getCurrentHoldings();
  let bestPerformer = null;
  let worstPerformer = null;
  let highestReturn = -Infinity;
  let lowestReturn = Infinity;

  for (const h of holdings) {
    if (h.unrealized_pnl != null && h.avg_buy_in > 0 && h.total_shares > 0) {
      const invested = h.avg_buy_in * h.total_shares;
      const returnPct = (h.unrealized_pnl / invested) * 100;

      if (returnPct > highestReturn) {
        highestReturn = returnPct;
        bestPerformer = h;
      }

      if (returnPct < lowestReturn) {
        lowestReturn = returnPct;
        worstPerformer = h;
      }
    }
  }

  return (
    <div class="container">
      <Head>
        <title>{t("dashboard.title")} - Analytics</title>
      </Head>
      <main>
        <div class="mt-4 mb-8">
          <h1 class="text-3xl font-bold m-0">Portfolio Analytics</h1>
          <p class="text-secondary mt-2">
            Deep dive into your portfolio performance and dividend growth.
          </p>
        </div>

        <GlassCard class="mt-4">
          <div class="metric-grid">
            <MetricCard
              title="Total Dividends"
              value={`€${totalDividends.toFixed(2)}`}
              valueClass="text-positive"
            />
            <MetricCard
              title={`Dividends (${lastMonthLabel})`}
              value={`€${lastMonthDividend.toFixed(2)}`}
              valueClass="text-positive"
            />
            <MetricCard
              title="Best Performer"
              value={bestPerformer
                ? `${bestPerformer.name || bestPerformer.symbol}`
                : "N/A"}
            />
            <MetricCard
              title="Highest Return"
              value={highestReturn !== -Infinity
                ? `+${highestReturn.toFixed(2)}%`
                : "N/A"}
              valueClass="text-positive"
            />
            <MetricCard
              title="Worst Performer"
              value={worstPerformer
                ? `${worstPerformer.name || worstPerformer.symbol}`
                : "N/A"}
            />
            <MetricCard
              title="Lowest Return"
              value={lowestReturn !== Infinity
                ? `${lowestReturn.toFixed(2)}%`
                : "N/A"}
              valueClass="text-negative"
            />
          </div>
        </GlassCard>

        <GlassCard class="mt-8">
          <h2 class="mb-6">Investment Growth</h2>
          <PerformanceChart series={performanceSeries} />
        </GlassCard>

        <div class="flex flex-col md:flex-row gap-8 mt-8">
          <GlassCard class="w-full">
            <DividendsChart dividends={dividends} />
          </GlassCard>
        </div>
      </main>
    </div>
  );
});
