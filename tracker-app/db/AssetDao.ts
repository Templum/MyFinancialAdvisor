import { getDb } from "./client.ts";
import { type Asset, isAsset } from "./types.ts";

export interface IAssetDao {
  getAllAssets(): Asset[];
  getAssetBySymbol(symbol: string): Asset | undefined;
  updateAssetName(symbol: string, name: string): void;
}

export class AssetDao implements IAssetDao {
  getAllAssets(): Asset[] {
    const db = getDb();
    const stmt = db.prepare(
      "SELECT symbol, name, asset_class FROM assets ORDER BY name ASC",
    );
    const results = stmt.all();
    if (!Array.isArray(results)) return [];
    return (results as unknown[]).filter(isAsset);
  }

  getAssetBySymbol(symbol: string): Asset | undefined {
    const db = getDb();
    const stmt = db.prepare(
      "SELECT symbol, name, asset_class FROM assets WHERE symbol = ?",
    );
    const result = stmt.get(symbol);
    return isAsset(result) ? result : undefined;
  }

  updateAssetName(symbol: string, name: string): void {
    const db = getDb();
    const stmt = db.prepare(
      "UPDATE assets SET name = ? WHERE symbol = ?",
    );
    stmt.run(name, symbol);
  }
}

export const assetDao = new AssetDao();
