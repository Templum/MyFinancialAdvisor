#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');
const { parseArgs } = require('node:util');

// 1. Parse Arguments using node:util
const options = {
    isin: { type: 'string' },
    macro: { type: 'boolean', default: false },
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

if (args.help || (!args.isin && !args.macro)) {
    console.log(`
Usage: node fetch_news.js [options]

Options:
  --isin <ISIN>        Fetch recent news for a specific asset ISIN.
  --macro              Fetch general macroeconomic news.
  --json               Output the result as a raw JSON object (default).
  --md                 Output the result as formatted Markdown.
  --help               Show this help message.
`);
    process.exit(0);
}

// 2. Load Env securely from .env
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
 * @typedef {Object} EodhdArticle
 * @property {string} date
 * @property {string} title
 * @property {string} content
 * @property {string} link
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
        let newsUrl = '';

        if (args.isin) {
            // ID Mapping to get Ticker
            const mappingUrl = `https://eodhd.com/api/id-mapping?filter[isin]=${args.isin}&api_token=${API_KEY}&fmt=json`;
            const mapping = await fetchJson(mappingUrl);
            
            const data = mapping.data;
            if (!data || data.length === 0) {
                throw new Error(`No ticker mapped for ISIN ${args.isin}`);
            }
            
            const xetraTicker = data.find(item => item.symbol && item.symbol.endsWith('.XETRA'));
            const ticker = xetraTicker ? xetraTicker.symbol : data[0].symbol;

            newsUrl = `https://eodhd.com/api/news?s=${ticker}&api_token=${API_KEY}&limit=5&offset=0`;
        } else if (args.macro) {
            newsUrl = `https://eodhd.com/api/news?t=macro&api_token=${API_KEY}&limit=10&offset=0`;
        }

        const newsData = await fetchJson(newsUrl);
        
        if (!newsData || newsData.length === 0) {
            console.log("No news found.");
            process.exit(0);
        }

        if (args.md) {
            console.log("### Recent News Articles\\n");
            newsData.forEach(article => {
                console.log(`- **${article.title}** (${article.date})`);
                console.log(`  > ${article.content.replace(/\\n/g, ' ')}\\n`);
            });
        } else {
            console.log(JSON.stringify(newsData, null, 2));
        }

    } catch (err) {
        console.error(`Failed to fetch EODHD news:`, err.message);
        process.exit(1);
    }
})();
