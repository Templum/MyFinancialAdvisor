import { Head } from "fresh/runtime";
import { define } from "../../utils.ts";
import { GlassCard } from "../../components/GlassCard.tsx";
import { Button } from "../../components/Button.tsx";
import { Badge } from "../../components/Badge.tsx";
import { MetricCard } from "../../components/MetricCard.tsx";
import ActivityFilter from "../../islands/ActivityFilter.tsx";
import AssetDevelopmentChart from "../../islands/AssetDevelopmentChart.tsx";
import AssetNameEditor from "../../islands/AssetNameEditor.tsx";
import { portfolioDao, transactionDao } from "../../db/index.ts";

export default define.page(function AssetDetail(ctx) {
  const { t } = ctx.state;
  const { isin } = ctx.params;

  const holding = portfolioDao.getHoldingBySymbol(isin);
  const transactions = transactionDao.getTransactionsBySymbol(isin);
  const developmentSeries = portfolioDao.getAssetDevelopmentSeries(isin);
  const isProfit = (holding?.unrealized_pnl || 0) >= 0;
  const assetClass = holding?.asset_class || "STOCK";
  const isBond = assetClass === "BOND";
  const isETF = assetClass === "ETF";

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
            <span class="text-3xl font-bold text-primary break-all">
              €{totalValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        <GlassCard class="mt-4 relative overflow-hidden">
          {/* Subtle thematic glow based on asset class */}
          <div class={`absolute top-0 right-0 w-64 h-64 rounded-full mix-blend-screen filter blur-[100px] opacity-10 pointer-events-none ${isBond ? 'bg-[var(--accent-orange)]' : isETF ? 'bg-[var(--accent-cyan)]' : 'bg-[var(--accent-purple)]'}`}></div>
          
          <div class="flex items-center gap-4 relative z-10">
            <div class="flex-1">
              <AssetNameEditor 
                isin={isin} 
                initialName={holding?.name || isin} 
              />
            </div>
            {isBond && <Badge class="badge-bond" style="background: rgba(249, 115, 22, 0.2); color: var(--accent-orange); border-color: rgba(249, 115, 22, 0.3)">Bond</Badge>}
            {isETF && <Badge style="background: rgba(6, 182, 212, 0.2); color: var(--accent-cyan); border-color: rgba(6, 182, 212, 0.3)">ETF</Badge>}
            {!isBond && !isETF && <Badge style="background: rgba(139, 92, 246, 0.2); color: var(--accent-purple); border-color: rgba(139, 92, 246, 0.3)">Stock</Badge>}
          </div>

          <div class="metric-grid mt-4 mb-8 relative z-10">
            <MetricCard
              title={isBond ? "Nominal Value" : (isETF ? "ETF Units" : "Shares Owned")}
              value={totalShares.toLocaleString("en-US", { maximumFractionDigits: 4 })}
            />
            <MetricCard
              title={t("asset.average_buy_in")}
              value={`€${holding?.avg_buy_in?.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || "0.00"}`}
            />
            <MetricCard
              title={t("asset.market_price")}
              value={holding?.market_price
                ? `€${holding.market_price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                : "N/A"}
            />
            <MetricCard
              title={t("asset.unrealized_pnl")}
              value={holding?.unrealized_pnl != null
                ? `€${holding.unrealized_pnl.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                : "N/A"}
              valueClass={holding?.unrealized_pnl != null ? (isProfit ? "text-positive" : "text-negative") : "text-muted"}
            />
            <MetricCard
              title={t("asset.return_percentage") || "Return (%)"}
              value={holding?.unrealized_pnl != null
                ? `${returnPercentage >= 0 ? "+" : ""}${
                  returnPercentage.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                }%`
                : "N/A"}
              valueClass={holding?.unrealized_pnl != null ? (returnPercentage >= 0 ? "text-positive" : "text-negative") : "text-muted"}
            />
          </div>

          <div class="mt-8">
            {developmentSeries.length > 1 ? (
              <div class="mb-8">
                <AssetDevelopmentChart series={developmentSeries} isBond={isBond} />
              </div>
            ) : (
              <div class="mb-8 flex flex-col items-center justify-center p-10 rounded-xl border border-[var(--glass-border)] bg-[rgba(255,255,255,0.02)]">
                <svg class="w-12 h-12 text-secondary mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                </svg>
                <span class="text-secondary text-sm">Insufficient data for chart</span>
              </div>
            )}

            <h3 class="mb-4 relative z-10">{isBond ? "Interest & Events" : t("asset.historical_events")}</h3>
            <div class="relative z-10">
              <ActivityFilter transactions={transactions} />
            </div>
          </div>
        </GlassCard>
      </main>
    </div>
  );
});
