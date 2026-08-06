import { JSX } from "preact";
import type { CurrentHolding } from "../db/types.ts";
import { Badge } from "../components/Badge.tsx";

export interface InteractiveAssetTableProps {
  holdings: CurrentHolding[];
  translations: Record<string, string>;
}

export default function InteractiveAssetTable(
  { holdings, translations }: InteractiveAssetTableProps,
) {
  return (
    <div class="data-table-wrapper">
      <table class="data-table" style="table-layout: fixed; width: 100%;">
        <thead>
          <tr>
            <th style="width: 25%;">{translations.asset}</th>
            <th style="width: 15%; text-align: right;">
              {translations.shares}
            </th>
            <th style="width: 15%; text-align: right;">
              {translations.avg_buy_in}
            </th>
            <th style="width: 15%; text-align: right;">
              {translations.current_price}
            </th>
            <th style="width: 15%; text-align: right;">
              {translations.unrealized_pnl}
            </th>
            <th style="width: 15%; text-align: right;">
              {translations.action}
            </th>
          </tr>
        </thead>
        <tbody>
          {holdings.length === 0 && (
            <tr>
              <td
                colSpan={6}
                style="text-align: center; padding: 2rem;"
                class="text-secondary"
              >
                No holdings found
              </td>
            </tr>
          )}
          {holdings.map((h) => {
            const isProfit = (h.unrealized_pnl || 0) >= 0;
            return (
              <tr key={h.symbol}>
                <td>
                  <div class="flex flex-col gap-1 items-start">
                    <strong
                      class="truncate block max-w-[200px]"
                      title={h.name || h.symbol}
                    >
                      {h.name || h.symbol}
                    </strong>
                    <div class="flex gap-2">
                      <Badge>{h.symbol}</Badge>
                      {h.asset_class === "BOND" && (
                        <Badge class="badge-bond">Bond</Badge>
                      )}
                    </div>
                  </div>
                </td>
                <td style="text-align: right; white-space: nowrap;">
                  {h.total_shares.toLocaleString("en-US", { maximumFractionDigits: 4 })}
                </td>
                <td style="text-align: right; white-space: nowrap;">
                  €{h.avg_buy_in.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
                <td style="text-align: right; white-space: nowrap;">
                  {h.market_price ? `€${h.market_price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "N/A"}
                </td>
                <td
                  style="text-align: right; white-space: nowrap;"
                  class={isProfit ? "text-positive" : "text-negative"}
                >
                  {h.unrealized_pnl != null
                    ? `€${h.unrealized_pnl.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                    : "N/A"}
                </td>
                <td style="text-align: right;">
                  <a
                    href={`/asset/${h.symbol}`}
                    class="btn-secondary no-underline inline-block"
                  >
                    View Details
                  </a>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
