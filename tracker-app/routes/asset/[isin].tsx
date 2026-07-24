import { Head } from "fresh/runtime";
import { define } from "../../utils.ts";
import { GlassCard } from "../../components/GlassCard.tsx";
import { Button } from "../../components/Button.tsx";
import { MetricCard } from "../../components/MetricCard.tsx";
import ActivityFilter from "../../islands/ActivityFilter.tsx";
import AssetDevelopmentChart from "../../islands/AssetDevelopmentChart.tsx";
import { portfolioDao, transactionDao } from "../../db/index.ts";

export default define.page(function AssetDetail(ctx) {
  const { t } = ctx.state;
  const { isin } = ctx.params;

  const holding = portfolioDao.getHoldingBySymbol(isin);
  const transactions = transactionDao.getTransactionsBySymbol(isin);
  const developmentSeries = portfolioDao.getAssetDevelopmentSeries(isin);
  const isProfit = (holding?.unrealized_pnl || 0) >= 0;

  const totalShares = holding?.total_shares || 0;
  const currentPrice = holding?.market_price || holding?.avg_buy_in || 0;
  const totalValue = totalShares * currentPrice;
  const investedAmount = totalShares * (holding?.avg_buy_in || 0);
  const returnPercentage = investedAmount > 0 && holding?.unrealized_pnl != null
    ? (holding.unrealized_pnl / investedAmount) * 100
    : 0;

  return (
    <div class="container">
      <Head>
        <title>{t("asset.title")} - {holding?.name || isin}</title>
      </Head>
      <main>
        <div class="flex justify-between items-center mb-8">
          <a href="/" class="no-underline inline-block">
            <Button variant="secondary">{t("asset.back_to_dashboard")}</Button>
          </a>
          <div class="text-right">
            <span class="text-secondary text-sm block">
              {t("asset.total_value") || "Total Value"}
            </span>
            <span class="text-3xl font-bold text-primary">
              €{totalValue.toFixed(2)}
            </span>
          </div>
        </div>

        <GlassCard class="mt-4">
          <h2 class="text-2xl font-bold mb-6">
            {holding?.name || isin}{" "}
            <span class="text-secondary text-base font-medium">({isin})</span>
          </h2>

          <div class="metric-grid mt-4 mb-8">
            <MetricCard
              title={t("asset.total_shares") || "Shares Owned"}
              value={totalShares.toString()}
            />
            <MetricCard
              title={t("asset.average_buy_in")}
              value={`€${holding?.avg_buy_in?.toFixed(2) || "0.00"}`}
            />
            <MetricCard
              title={t("asset.market_price")}
              value={holding?.market_price
                ? `€${holding.market_price.toFixed(2)}`
                : "N/A"}
            />
            <MetricCard
              title={t("asset.unrealized_pnl")}
              value={holding?.unrealized_pnl != null
                ? `€${holding.unrealized_pnl.toFixed(2)}`
                : "N/A"}
              valueClass={isProfit ? "text-positive" : "text-negative"}
            />
            <MetricCard
              title={t("asset.return_percentage") || "Return (%)"}
              value={holding?.unrealized_pnl != null
                ? `${returnPercentage >= 0 ? "+" : ""}${
                  returnPercentage.toFixed(2)
                }%`
                : "N/A"}
              valueClass={returnPercentage >= 0
                ? "text-positive"
                : "text-negative"}
            />
          </div>

          <div class="mt-8">
            {developmentSeries.length > 0 && (
              <div class="mb-8">
                <AssetDevelopmentChart series={developmentSeries} />
              </div>
            )}

            <h3 class="mb-4">{t("asset.historical_events")}</h3>
            <ActivityFilter transactions={transactions} />
          </div>
        </GlassCard>
      </main>
    </div>
  );
});
