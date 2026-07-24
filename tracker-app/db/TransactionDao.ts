import { getDb } from "./client.ts";
import { isTransaction, type Transaction } from "./types.ts";

export interface ITransactionDao {
  getRecentTransactions(limit?: number): Transaction[];
  getTransactionsBySymbol(symbol: string): Transaction[];
  getTransactionById(id: string): Transaction | undefined;
}

export class TransactionDao implements ITransactionDao {
  getRecentTransactions(limit = 5): Transaction[] {
    const db = getDb();
    const stmt = db.prepare(
      "SELECT t.*, a.name FROM transactions t LEFT JOIN assets a ON t.symbol = a.symbol ORDER BY t.datetime DESC LIMIT ?",
    );
    const results = stmt.all(limit);
    if (!Array.isArray(results)) return [];
    return (results as unknown[]).filter(isTransaction);
  }

  getTransactionsBySymbol(symbol: string): Transaction[] {
    const db = getDb();
    const stmt = db.prepare(
      "SELECT t.*, a.name FROM transactions t LEFT JOIN assets a ON t.symbol = a.symbol WHERE t.symbol = ? ORDER BY t.datetime DESC",
    );
    const results = stmt.all(symbol);
    if (!Array.isArray(results)) return [];
    return (results as unknown[]).filter(isTransaction);
  }

  getTransactionById(id: string): Transaction | undefined {
    const db = getDb();
    const stmt = db.prepare(
      "SELECT t.*, a.name FROM transactions t LEFT JOIN assets a ON t.symbol = a.symbol WHERE t.transaction_id = ?",
    );
    const result = stmt.get(id);
    return isTransaction(result) ? result : undefined;
  }
}

export const transactionDao = new TransactionDao();
