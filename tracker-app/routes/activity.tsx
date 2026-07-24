import { Head } from "fresh/runtime";
import { define } from "../utils.ts";
import { GlassCard } from "../components/GlassCard.tsx";
import { transactionDao } from "../db/index.ts";
import ActivityFilter from "../islands/ActivityFilter.tsx";

export default define.page(function Activity(ctx) {
  const { t } = ctx.state;

  // Fetch all transactions or a large number for the dedicated page
  const allTransactions = transactionDao.getRecentTransactions(100);

  return (
    <div class="container">
      <Head>
        <title>{t("dashboard.title")} - Activity</title>
      </Head>
      <main>
        <div class="mt-4 mb-8">
          <h1 class="text-3xl font-bold m-0">Transaction History</h1>
          <p class="text-secondary mt-2">
            A complete record of your buys, sells, dividends, and corrections.
          </p>
        </div>

        <GlassCard class="mt-4">
          <ActivityFilter transactions={allTransactions} />
        </GlassCard>
      </main>
    </div>
  );
});
