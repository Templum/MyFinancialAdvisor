import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Resolving the db path relative to this file
let DB_PATH = join(__dirname, "../../data/tracker.db");

// If running in a compiled binary, import.meta.url points to a temporary VFS path.
// In that case, fallback to Deno.cwd() or an environment variable.
if (__dirname.includes("deno-compile-")) {
  DB_PATH = Deno.env.get("DB_PATH") || join(Deno.cwd(), "../data/tracker.db");
} else {
  DB_PATH = Deno.env.get("DB_PATH") || DB_PATH;
}

let dbInstance: DatabaseSync | null = null;

/**
 * Returns a singleton read/write connection to the SQLite database.
 * The tracker app can write to cache market data from EODHD.
 */
export function getDb(): DatabaseSync {
  if (!dbInstance) {
    dbInstance = new DatabaseSync(DB_PATH);
    // Initialize market_data table for EODHD caching
    dbInstance.exec(`
      CREATE TABLE IF NOT EXISTS market_data (
          symbol TEXT PRIMARY KEY,
          close_price REAL,
          date TEXT,
          updated_at TEXT,
          FOREIGN KEY(symbol) REFERENCES assets(symbol)
      );
    `);
  }
  return dbInstance;
}
