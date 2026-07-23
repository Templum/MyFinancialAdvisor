#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');
const { parseArgs } = require('node:util');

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

// Base dir is where the command is run from.
const inboxDir = path.resolve(args.inbox);
const portfolioFile = path.resolve(args.portfolio);
const logFile = path.resolve(args.log);
const csvFile = path.join(inboxDir, 'Transaktionsexport.csv');

if (!fs.existsSync(csvFile)) {
    console.error(`Error: Could not find ${csvFile} in ${inboxDir}`);
    process.exit(1);
}

// Parse CSV manually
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

const portfolio = {};

for (let i = 0; i < transactions.length; i++) {
    const tx = transactions[i];
    const sharesStr = tx.shares;
    if (!sharesStr) continue;
    
    const shares = parseFloat(sharesStr);
    if (isNaN(shares) || shares === 0) continue;
    
    if (tx.category === 'CASH') continue;
    
    const price = parseFloat(tx.price || '0');
    let symbol = (tx.symbol || '').trim();
    const name = (tx.name || '').trim();
    
    if (!symbol) symbol = name;
    if (!symbol) continue;
    
    if (!portfolio[symbol]) {
        portfolio[symbol] = {
            name: name,
            quantity: 0.0,
            total_invested: 0.0
        };
    }
    
    const type = tx.type;
    
    if (type === 'ISIN_CHANGE') {
        if (shares < 0) {
            // Selling old ISIN
            let costToTransfer = 0;
            if (portfolio[symbol].quantity > 0) {
                const avgPrice = portfolio[symbol].total_invested / portfolio[symbol].quantity;
                costToTransfer = Math.abs(shares) * avgPrice;
                portfolio[symbol].quantity += shares;
                portfolio[symbol].total_invested -= costToTransfer;
            }
            
            // Look for the corresponding positive ISIN_CHANGE
            for (let j = 0; j < transactions.length; j++) {
                if (i !== j && transactions[j].type === 'ISIN_CHANGE' && transactions[j].datetime === tx.datetime) {
                    const nextShares = parseFloat(transactions[j].shares || '0');
                    if (nextShares > 0) {
                        transactions[j]._transferredCost = costToTransfer;
                        if (j < i) {
                            // The positive transaction was processed before this one
                            let newSymbol = (transactions[j].symbol || '').trim() || (transactions[j].name || '').trim();
                            if (newSymbol && portfolio[newSymbol]) {
                                portfolio[newSymbol].total_invested += costToTransfer;
                            }
                        }
                        break;
                    }
                }
            }
        } else {
            // Buying new ISIN
            portfolio[symbol].quantity += shares;
            portfolio[symbol].total_invested += (tx._transferredCost || 0);
        }
    } else if (shares > 0) {
        portfolio[symbol].quantity += shares;
        portfolio[symbol].total_invested += shares * price;
    } else {
        // Sell
        if (portfolio[symbol].quantity > 0) {
            const avgPrice = portfolio[symbol].total_invested / portfolio[symbol].quantity;
            portfolio[symbol].quantity += shares;
            portfolio[symbol].total_invested = Math.max(0, portfolio[symbol].quantity * avgPrice);
        } else {
            portfolio[symbol].quantity += shares;
        }
    }
}

// Filter out empty positions
const activePortfolio = Object.entries(portfolio)
    .filter(([_, data]) => data.quantity > 1e-6)
    .map(([sym, data]) => {
        const qty = data.quantity;
        const avgPrice = qty > 0 ? data.total_invested / qty : 0;
        
        let qtyStr = qty.toFixed(6).replace(/0+$/, '').replace(/\.$/, '');
        return {
            Ticker: sym,
            Asset_Name: data.name,
            Quantity: qtyStr,
            Buy_In_Price: avgPrice.toFixed(2),
            Currency: 'EUR',
            Last_Updated: new Date().toISOString().split('T')[0]
        };
    });

if (args['dry-run']) {
    console.log("DRY RUN - No files will be modified.");
    console.log(`Active positions: ${activePortfolio.length}`);
    process.exit(0);
}

// Write to portfolio.csv
const headers = ["Ticker", "Asset_Name", "Quantity", "Buy_In_Price", "Currency", "Last_Updated"];
let csvOutput = headers.join(',') + '\n';
activePortfolio.forEach(row => {
    csvOutput += headers.map(h => {
        let val = row[h] || '';
        if (val.includes(',') || val.includes('"')) {
            val = '"' + val.replace(/"/g, '""') + '"';
        }
        return val;
    }).join(',') + '\n';
});

fs.mkdirSync(path.dirname(portfolioFile), { recursive: true });
fs.writeFileSync(portfolioFile, csvOutput, 'utf-8');

// Append to log
const logEntry = `\n## [${new Date().toISOString().split('T')[0]}] /update-portfolio
- Successfully parsed Trade Republic transaction CSV from \`inbox/\`.
- Processed chronological transaction history including ISIN changes.
- Overwrote \`data/portfolio.csv\` with ${activePortfolio.length} active positions.`;

fs.mkdirSync(path.dirname(logFile), { recursive: true });
fs.appendFileSync(logFile, logEntry + '\n', 'utf-8');

// Delete CSV
fs.unlinkSync(csvFile);

console.log(`Successfully updated portfolio with ${activePortfolio.length} active positions.`);
console.log(`Deleted ${csvFile}`);
