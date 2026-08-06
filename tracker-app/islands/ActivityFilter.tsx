import { JSX } from "preact";
import { useState } from "preact/hooks";
import type { Transaction } from "../db/types.ts";
import { RecentActivityList } from "../components/RecentActivityList.tsx";

export interface ActivityFilterProps {
  transactions: Transaction[];
}

export default function ActivityFilter({ transactions }: ActivityFilterProps) {
  const [filter, setFilter] = useState<string>("ALL");

  const filteredTransactions = transactions.filter((tx) => {
    if (filter === "ALL") return true;
    if (filter === "BUYS") return tx.type === "BUY";
    if (filter === "SELLS") return tx.type === "SELL";
    if (filter === "DIVIDENDS") return tx.type === "DIVIDEND" || tx.type === "INTEREST_PAYMENT";
    return true;
  });

  return (
    <div>
      <div class="flex gap-4 mb-6">
        <button
          type="button"
          class={filter === "ALL" ? "btn-primary" : "btn-secondary"}
          onClick={() => setFilter("ALL")}
        >
          All
        </button>
        <button
          type="button"
          class={filter === "BUYS" ? "btn-primary" : "btn-secondary"}
          onClick={() => setFilter("BUYS")}
        >
          Buys
        </button>
        <button
          type="button"
          class={filter === "SELLS" ? "btn-primary" : "btn-secondary"}
          onClick={() => setFilter("SELLS")}
        >
          Sells
        </button>
        <button
          type="button"
          class={filter === "DIVIDENDS" ? "btn-primary" : "btn-secondary"}
          onClick={() => setFilter("DIVIDENDS")}
        >
          Dividends
        </button>
      </div>
      <RecentActivityList
        transactions={filteredTransactions}
        emptyMessage={`No ${
          filter !== "ALL" ? filter.toLowerCase() : "activity"
        } found`}
      />
    </div>
  );
}
