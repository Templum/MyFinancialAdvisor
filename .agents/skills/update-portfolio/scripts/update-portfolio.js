#!/usr/bin/env -S node --experimental-sqlite

const fs = require('node:fs');
const path = require('node:path');
const { parseArgs } = require('node:util');
const { DatabaseSync } = require('node:sqlite');

const options = {
    inbox: { type: 'string', default: 'inbox' },
    portfolio: { type: 'string', default: 'data/portfolio.csv' },
    log: { type: 'string', default: 'logs/execution-log.md' },
    'dry-run': { type: 'boolean', default: false },
    help: { type: 'boolean', default: false },
};

let args;
try {
    const parsed = parseArgs({ options, strict: false });
    args = parsed.values;
} catch (e) {
    console.error("Error parsing arguments:", e.message);
    process.exit(1);
}

if (args.help) {
    console.log(`
Usage: node update-portfolio.js [options]

Options:
  --inbox <path>       Path to inbox directory (default: inbox)
  --portfolio <path>   Path to portfolio.csv (default: data/portfolio.csv)
  --log <path>         Path to execution-log.md (default: logs/execution-log.md)
  --dry-run            Run without modifying any files
  --help               Show this help message
`);
    process.exit(0);
}

const baseDir = process.cwd();
const inboxDir = path.resolve(baseDir, args.inbox);
const portfolioFile = path.resolve(baseDir, args.portfolio);
const logFile = path.resolve(baseDir, args.log);
const dbFile = path.resolve(baseDir, 'data/tracker.db');
const csvFile = path.join(inboxDir, 'Transaktionsexport.csv');

if (!fs.existsSync(csvFile)) {
    console.error(`Error: Could not find ${csvFile} in ${inboxDir}`);
    process.exit(1);
}

fs.mkdirSync(path.dirname(dbFile), { recursive: true });

const db = new DatabaseSync(dbFile);

// Initialize Schema - Convert current_holdings from view to table
db.exec(`
CREATE TABLE IF NOT EXISTS assets (
    symbol TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    asset_class TEXT
);

CREATE TABLE IF NOT EXISTS transactions (
    transaction_id TEXT PRIMARY KEY,
    datetime TEXT NOT NULL,
    date TEXT NOT NULL,
    category TEXT NOT NULL,
    type TEXT NOT NULL,
    symbol TEXT,
    shares REAL,
    price REAL,
    amount REAL NOT NULL,
    fee REAL DEFAULT 0,
    tax REAL DEFAULT 0,
    original_amount REAL,
    original_currency TEXT,
    fx_rate REAL,
    FOREIGN KEY(symbol) REFERENCES assets(symbol)
);

DROP VIEW IF EXISTS current_holdings;
CREATE VIEW IF NOT EXISTS current_holdings AS
SELECT 
    symbol,
    SUM(shares) as total_shares,
    SUM(CASE WHEN amount < 0 THEN amount ELSE 0 END) / 
    NULLIF(SUM(CASE WHEN amount < 0 THEN shares ELSE 0 END), 0) * -1 as avg_buy_in
FROM transactions 
WHERE type IN (
  'BUY', 'SELL', 'FREE_RECEIPT', 'ISIN_CHANGE', 
  'RIGHTS', 'CAPITAL_REDUCTION', 'CREDIT', 
  'REDEMPTION', 'EARLY_REDEMPTION'
)
GROUP BY symbol
HAVING total_shares > 0;
`);

function parseCsv(text) {
    const lines = text.trim().split('\n');
    const records = [];
    const headers = parseCsvLine(lines[0]);
    
    for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue;
        const values = parseCsvLine(lines[i]);
        const record = {};
        headers.forEach((h, idx) => {
            record[h] = values[idx];
        });
        records.push(record);
    }
    return records;
}

function parseCsvLine(text) {
    let ret = [];
    let inQuote = false;
    let value = "";
    for (let i = 0; i < text.length; i++) {
        let char = text[i];
        if (inQuote) {
            if (char === '"') {
                if (i < text.length - 1 && text[i+1] === '"') {
                    value += '"';
                    i++;
                } else {
                    inQuote = false;
                }
            } else {
                value += char;
            }
        } else {
            if (char === '"') {
                inQuote = true;
            } else if (char === ',') {
                ret.push(value);
                value = "";
            } else {
                value += char;
            }
        }
    }
    ret.push(value);
    return ret;
}

const fileContent = fs.readFileSync(csvFile, 'utf-8');
const transactions = parseCsv(fileContent);

if (args['dry-run']) {
    console.log("DRY RUN - No files or database will be modified.");
    process.exit(0);
}

const insertAsset = db.prepare(`
    INSERT INTO assets (symbol, name, asset_class) 
    VALUES (?, ?, ?)
    ON CONFLICT(symbol) DO UPDATE SET 
        name = CASE 
            WHEN excluded.name NOT LIKE '%. 20__' THEN excluded.name 
            ELSE name 
        END
`);

const insertTransaction = db.prepare(`
    INSERT OR IGNORE INTO transactions (
        transaction_id, datetime, date, category, type, symbol, 
        shares, price, amount, fee, tax, 
        original_amount, original_currency, fx_rate
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

let insertedCount = 0;

for (let i = 0; i < transactions.length; i++) {
    const tx = transactions[i];
    
    let symbol = (tx.symbol || '').trim();
    let name = (tx.name || '').trim();
    if (!symbol && name) symbol = name;
    
    // Extract real bond issuer name from description if available (e.g. "Buy trade US87264ABF12 T-MOBILE USA INC, quantity: ...")
    if (tx.asset_class === 'BOND' && tx.description) {
        const match = tx.description.match(/Buy trade [a-zA-Z0-9]+ (.*?), quantity:/i);
        if (match && match[1]) {
            name = match[1].trim();
        }
    }
    
    if (symbol) {
        insertAsset.run(symbol, name, tx.asset_class || '');
    }

    if (tx.transaction_id) {
        let dbShares = parseFloat(tx.shares || '0');
        if (tx.type === 'SELL' && dbShares > 0) {
            dbShares = -dbShares;
        }

        const res = insertTransaction.run(
            tx.transaction_id,
            tx.datetime || tx.date,
            tx.date,
            tx.category || '',
            tx.type || '',
            symbol || null,
            dbShares,
            parseFloat(tx.price || '0'),
            parseFloat(tx.amount || '0'),
            parseFloat(tx.fee || '0'),
            parseFloat(tx.tax || '0'),
            tx.original_amount ? parseFloat(tx.original_amount) : null,
            tx.original_currency || null,
            tx.fx_rate ? parseFloat(tx.fx_rate) : null
        );
        if (res.changes > 0) insertedCount++;
    }

}

// Fetch calculated holdings from the SQLite View and write to CSV
const getHoldings = db.prepare(`
    SELECT c.symbol, c.total_shares, c.avg_buy_in, a.name 
    FROM current_holdings c
    LEFT JOIN assets a ON c.symbol = a.symbol
`);
const holdings = getHoldings.all();

const headers = ["Ticker", "Asset_Name", "Quantity", "Buy_In_Price", "Currency", "Last_Updated"];
let csvOutput = headers.join(',') + '\n';
const today = new Date().toISOString().split('T')[0];

let activeCount = holdings.length;

for (const row of holdings) {
    let qtyStr = row.total_shares.toFixed(6).replace(/0+$/, '').replace(/\.$/, '');
    let buyInStr = (row.avg_buy_in || 0).toFixed(2);
    
    let outRow = [row.symbol, row.name || row.symbol, qtyStr, buyInStr, 'EUR', today];
    csvOutput += outRow.map(val => {
        if (typeof val === 'string' && (val.includes(',') || val.includes('"'))) {
            return '"' + val.replace(/"/g, '""') + '"';
        }
        return val;
    }).join(',') + '\n';
}

fs.mkdirSync(path.dirname(portfolioFile), { recursive: true });
fs.writeFileSync(portfolioFile, csvOutput, 'utf-8');

// Append to log
const logEntry = `\n## [${today}] [Skill: update-portfolio]
- Successfully parsed Trade Republic transaction CSV from \`inbox/\`.
- Inserted ${insertedCount} new chronological transaction(s) into SQLite.
- Calculated running cost basis and overwrote \`data/portfolio.csv\` with ${activeCount} active positions.`;

fs.mkdirSync(path.dirname(logFile), { recursive: true });
fs.appendFileSync(logFile, logEntry + '\n', 'utf-8');

// Delete CSV
fs.unlinkSync(csvFile);

console.log(`Successfully updated SQLite and portfolio.csv with ${activeCount} active positions. (${insertedCount} new transactions added)`);
console.log(`Deleted ${csvFile}`);
