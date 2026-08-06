import { App, staticFiles } from "fresh";
import { define, type State } from "./utils.ts";
import { portfolioDao } from "./db/index.ts";
import { fetchAndCacheMarketData } from "./utils/eodhd.ts";
import { load } from "jsr:@std/dotenv";

// Ensure .env is loaded from the git root
await load({ envPath: "../.env", export: true });

export const app = new App<State>();

app.use(staticFiles());

// Start background syncing of market data
export const syncMarketData = async () => {
  try {
    const holdings = portfolioDao.getCurrentHoldings();
    const symbols = holdings.map((h) => h.symbol);
    if (symbols.length > 0) {
      console.log("Checking if EODHD market data needs syncing...");
      await fetchAndCacheMarketData(symbols);
    }
  } catch (error) {
    console.error("Failed to sync market data", error);
  }
};

// Initial sync on boot
syncMarketData();

// this is the same as the /api/:name route defined via a file. feel free to delete this!
app.get("/api2/:name", (ctx) => {
  const name = ctx.params.name;
  return new Response(
    `Hello, ${name.charAt(0).toUpperCase() + name.slice(1)}!`,
  );
});

// Include file-system based routes here
app.fsRoutes();

// If this file is run directly (e.g. via deno run or compiled binary), start the server
if (import.meta.main) {
  const port = parseInt(Deno.env.get("PORT") || "8000");
  console.log(`Starting server on http://localhost:${port}`);

  // Start the server without blocking so we can open the browser
  const server = Deno.serve({ port }, app.handler());

  // Wait for the server to close if necessary
  await server.finished;
}
