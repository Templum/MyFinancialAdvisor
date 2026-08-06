import type { Transaction } from "../db/types.ts";

export interface RecentActivityListProps {
  transactions: Transaction[];
  emptyMessage?: string;
}

export function RecentActivityList(
  { transactions, emptyMessage = "No recent activity" }:
    RecentActivityListProps,
) {
  return (
    <ul class="activity-list">
      {transactions.length === 0 && (
        <li class="text-secondary">{emptyMessage}</li>
      )}
      {transactions.map((tx) => {
        const isCorrection = (tx.type === "DIVIDEND" && tx.amount < 0) ||
          (tx.type === "INTEREST_PAYMENT" && tx.amount < 0) ||
          (tx.type === "BUY" && tx.amount > 0) ||
          (tx.type === "SELL" && tx.amount < 0);
        const displayName = tx.name || tx.symbol || "";
        return (
          <li
            key={tx.transaction_id}
            class="activity-list-item"
            style={isCorrection
              ? "border-left: 4px solid var(--accent-orange); padding-left: 0.5rem; background-color: rgba(249, 115, 22, 0.1);"
              : ""}
          >
            <div>
              <span class="text-secondary">{tx.date}</span>
              <span class="activity-list-title">
                {isCorrection
                  ? (
                    <span
                      class="font-bold"
                      style="color: var(--accent-orange); margin-right: 0.5rem;"
                    >
                      CORRECTION{" "}
                    </span>
                  )
                  : null}
                {tx.type} {displayName ? `(${displayName})` : ""}
              </span>
            </div>
            <div>
              <span
                class={`activity-list-amount ${
                  tx.shares ? "tooltip-container" : ""
                } ${tx.amount > 0 ? "text-positive" : "text-negative"}`}
              >
                €{tx.amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                {tx.shares
                  ? (
                    <span class="tooltip-text">
                      {tx.shares.toLocaleString("en-US", { maximumFractionDigits: 4 })} Quantity
                    </span>
                  )
                  : null}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
