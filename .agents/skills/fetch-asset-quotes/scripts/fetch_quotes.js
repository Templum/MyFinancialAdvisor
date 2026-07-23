#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');
const { parseArgs } = require('node:util');

// 1. Parse Arguments using node:util
const options = {
    isin: { type: 'string' },
    json: { type: 'boolean', default: false },
    md: { type: 'boolean', default: false },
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
Usage: node eodhd_quotes.js [options]

Options:
  --isin <ISIN>        (Required) The ISIN to fetch market data for.
  --json               Output the result as a raw JSON object (default).
  --md                 Output the result as a formatted Markdown table row.
  --help               Show this help message.
`);
    process.exit(0);
}

const isin = args.isin;
if (!isin) {
    console.error("Error: --isin is required.");
    process.exit(1);
}

// 2. Load Env securely from .env
// We load from ../../../../.env to extract EODHD_API_KEY
const envPath = path.resolve(__dirname, '../../../../.env');
if (fs.existsSync(envPath)) {
    const envConfig = fs.readFileSync(envPath, 'utf8').split('\n');
    envConfig.forEach(line => {
        const match = line.match(/^([^=]+)=(.*)$/);
        if (match) {
            process.env[match[1]] = match[2].trim();
        }
    });
}

const API_KEY = process.env.EODHD_API_KEY;
if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    console.error("Error: Valid EODHD_API_KEY not found in .env");
    process.exit(1);
}

// 3. EODHD Response Type Definitions
/**
 * @typedef {Object} EodhdMapping
 * @property {string} Code
 * @property {string} Exchange
 * @property {string} ISIN
 */

/**
 * @typedef {Object} EodhdRealTime
 * @property {number} close
 * @property {number} high
 * @property {number} low
 * @property {number} volume
 */

/**
 * @typedef {Object} EodhdFundamentals
 * @property {Object} Technicals
 * @property {number} [Technicals['52WeekHigh']]
 */

// 4. Helper for native fetch
/**
 * @param {string} url 
 * @returns {Promise<any>}
 */
async function fetchJson(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}: ${await response.text()}`);
    return response.json();
}

// 5. Main Execution
(async () => {
    try {
        // ID Mapping
        const mappingUrl = `https://eodhd.com/api/id-mapping?filter[isin]=${isin}&api_token=${API_KEY}&fmt=json`;
        const mapping = await fetchJson(mappingUrl);
        
        const data = mapping.data;
        if (!data || data.length === 0) {
            throw new Error(`No ticker mapped for ISIN ${isin}`);
        }
        
        // Prefer XETRA for EUR standardization, fallback to first
        const xetraTicker = data.find(item => item.symbol && item.symbol.endsWith('.XETRA'));
        const ticker = xetraTicker ? xetraTicker.symbol : data[0].symbol;

        // Fetch EOD data (Live/Fundamentals API not available in All World plan)
        const oneYearAgo = new Date();
        oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
        const fromDate = oneYearAgo.toISOString().split('T')[0];

        const eodUrl = `https://eodhd.com/api/eod/${ticker}?api_token=${API_KEY}&fmt=json&period=d&order=d&from=${fromDate}`;
        const eodData = await fetchJson(eodUrl);

        if (!eodData || eodData.length === 0) {
            throw new Error(`No EOD data returned for ticker ${ticker}`);
        }

        const currentPrice = eodData[0].close;
        let fiftyTwoWeekHigh = currentPrice;
        for (const day of eodData) {
            if (day.high > fiftyTwoWeekHigh) {
                fiftyTwoWeekHigh = day.high;
            }
        }

        const result = {
            isin,
            ticker,
            currentPrice: currentPrice || null,
            fiftyTwoWeekHigh: fiftyTwoWeekHigh || null
        };

        if (args.md) {
            console.log(`| ISIN | Ticker | Current Price | 52-Week High |\n|---|---|---|---|\n| ${isin} | ${ticker} | ${currentPrice} | ${fiftyTwoWeekHigh} |`);
        } else {
            console.log(JSON.stringify(result, null, 2));
        }
    } catch (err) {
        console.error(`Failed to fetch EODHD data for ISIN ${isin}:`, err.message);
        process.exit(1);
    }
})();
