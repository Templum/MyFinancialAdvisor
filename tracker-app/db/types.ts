export type AssetClass =
  | "STOCK"
  | "DERIVATIVE"
  | "CRYPTO"
  | "ETF"
  | "BOND"
  | (string & {});

export type TransactionCategory =
  | "CASH"
  | "TRADING"
  | "CORPORATE_ACTION"
  | "DELIVERY"
  | (string & {});

export type TransactionType =
  | "BUY"
  | "SELL"
  | "DIVIDEND"
  | "CUSTOMER_INBOUND"
  | "CUSTOMER_OUTBOUND"
  | "IPO_SUBSCRIPTION"
  | "EARNINGS"
  | "INTEREST_PAYMENT"
  | "TAX_OPTIMIZATION"
  | "CAPITAL_INCR_CASH"
  | "ISIN_CHANGE"
  | "STOCK_DIVIDEND"
  | "RIGHTS"
  | "CAPITAL_REDUCTION"
  | "CREDIT"
  | "REDEMPTION"
  | "EARLY_REDEMPTION"
  | "EXCHANGE"
  | "FREE_RECEIPT"
  | "REFERRAL"
  | "OTHER_EXECUTION"
  | "SEC_ACCOUNT"
  | (string & {});

export interface Asset {
  symbol: string;
  name: string;
  asset_class: AssetClass | null;
}

export interface Transaction {
  transaction_id: string;
  datetime: string;
  date: string;
  category: TransactionCategory;
  type: TransactionType;
  symbol: string | null;
  name?: string;
  shares: number | null;
  price: number | null;
  amount: number;
  fee: number;
  tax: number;
  original_amount: number | null;
  original_currency: string | null;
  fx_rate: number | null;
}

export interface CurrentHolding {
  symbol: string;
  name: string; // Note: Usually joined from assets table
  asset_class?: AssetClass | null;
  total_shares: number;
  avg_buy_in: number;
  market_price?: number;
  unrealized_pnl?: number;
}

export function isAsset(obj: any): obj is Asset {
  return (
    typeof obj === "object" &&
    obj !== null &&
    typeof obj.symbol === "string" &&
    typeof obj.name === "string" &&
    (typeof obj.asset_class === "string" || obj.asset_class === null)
  );
}

export function isTransaction(obj: any): obj is Transaction {
  return (
    typeof obj === "object" &&
    obj !== null &&
    typeof obj.transaction_id === "string" &&
    typeof obj.datetime === "string" &&
    typeof obj.date === "string" &&
    typeof obj.category === "string" &&
    typeof obj.type === "string" &&
    (typeof obj.symbol === "string" || obj.symbol === null) &&
    (typeof obj.shares === "number" || obj.shares === null) &&
    (typeof obj.price === "number" || obj.price === null) &&
    typeof obj.amount === "number" &&
    typeof obj.fee === "number" &&
    typeof obj.tax === "number" &&
    (typeof obj.original_amount === "number" || obj.original_amount === null) &&
    (typeof obj.original_currency === "string" ||
      obj.original_currency === null) &&
    (typeof obj.fx_rate === "number" || obj.fx_rate === null)
  );
}

export function isCurrentHolding(obj: any): obj is CurrentHolding {
  return (
    typeof obj === "object" &&
    obj !== null &&
    typeof obj.symbol === "string" &&
    typeof obj.name === "string" &&
    (typeof obj.asset_class === "string" || obj.asset_class === null || obj.asset_class === undefined) &&
    typeof obj.total_shares === "number" &&
    typeof obj.avg_buy_in === "number" &&
    (typeof obj.market_price === "number" || obj.market_price === undefined ||
      obj.market_price === null) &&
    (typeof obj.unrealized_pnl === "number" ||
      obj.unrealized_pnl === undefined || obj.unrealized_pnl === null)
  );
}
