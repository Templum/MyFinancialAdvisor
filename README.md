# MyFinancialAdvisor

A quantitative financial assistant designed to help you manage your private portfolio with AI assistance. This workspace acts as your personal risk manager, equity researcher, and strategy architect. It provides high-level capabilities to review your watchlist, identify new investment candidates, and systematically audit your current portfolio.

While this project was designed with Google Antigravity in mind, it should also work well with other similar agentic AI models. The included tools are tailored for specific workflows and services:
- **Broker Integration:** Portfolio updates are designed around the Trade Republic transaction export format.
- **Market Data:** Financial data and live quotes are extracted using the EODHD API.

> **Disclaimer:** This tool is for private use only. All trades must be executed manually by the human user at their own risk.

---

## 📂 Expected Folder Structure

The system relies on a strict directory structure to maintain context, logs, and state. 

```text
MyFinancialAdvisor/
├── .agents/
│   └── skills/                     # AI Agent Skill Definitions
│       ├── analyze-market-sentiment/
│       ├── audit-portfolio/
│       ├── define-strategy/
│       ├── discover-assets/
│       ├── fetch-asset-quotes/
│       ├── monitor-watchlist/
│       ├── stock-sentiment-screener/
│       ├── update-portfolio/
│       └── update-strategy/
├── data/                           # System State (Do not edit manually if possible)
│   ├── portfolio.csv               # Current holdings database
│   ├── strategy.md                 # Your 6-part quantitative strategy
│   └── watchlist.md                # Curated watchlist with target entry prices
├── inbox/                          # Drop zone for Trade Republic exports
│   └── Transaktionsexport.csv      # Processed and deleted automatically
├── logs/
│   └── execution-log.md            # Centralized timestamped audit trail of all AI actions
├── .env                            # Secrets (e.g., EODHD_API_KEY)
└── README.md
```

---

## ⚙️ Core Workflows & Text Diagrams

The agent operates through specific workflows triggered by your natural language requests.

### 1. The Setup Flow
If you are starting from scratch, the agent will interview you to build a quantitative strategy.

```text
[User: 'Create a new strategy'] 
  │
  ▼
{Skill: define-strategy} 
  │
  ▼
[6-Part Q&A Interview] 
  │
  ▼
[Generate data/strategy.md] 
  │
  ▼
[Log to execution-log.md]
```

### 2. The Maintenance Flow
When you make trades on Trade Republic, you must update the system state.

```text
[Drop Transaktionsexport.csv in inbox/] 
  │
  ▼
[User: 'I uploaded my new transactions'] 
  │
  ▼
{Skill: update-portfolio} 
  │
  ▼
[Parse & Update data/portfolio.csv] 
  │
  ▼
{Subagent} 
  │
  ▼
[Cross-reference Portfolio vs. Strategy Allocation Caps] 
  │
  ▼
[Alert User if Strategy Drift Occurred]
```

### 3. The Daily Operations Flow
Routines to run daily or weekly to monitor your risk and look for opportunities.

```text
[User: 'Check my portfolio']
  │
  ▼
{Skill: audit-portfolio}
  │
  ▼
[Fetch Live Quotes via EODHD]
  │
  ▼
[Compare Live Prices to Strategy Stop-Loss/Profit Targets]
  │
  ▼
[Generate Actionable Markdown Report]

---------------------------------------------------

[User: 'Check my watchlist']
  │
  ▼
{Skill: monitor-watchlist}
  │
  ▼
[Fetch Live Quotes via EODHD]
  │
  ▼
[Compare Live Prices to Target Entry Prices]
  │
  ▼
[Generate Buy Alerts Report]
```

### 4. The Research & Execution Flow
When you want to expand your portfolio or perform a final sanity check before buying.

```text
[User: 'How is the market today?']
  │
  ▼
{Skill: analyze-market-sentiment}
  │
  ▼
[Search Web for Macro News]
  │
  ▼
[Classify: Bullish/Bearish/High Volatility]
  │
  └─ (If High Volatility, Halt new discoveries) ─┐
                                                 ▼
[User: 'Find me new stocks'] ──────────────► {Skill: discover-assets}
                                                 │
                                                 ▼
                                             [Analyze Portfolio Gaps]
                                                 │
                                                 ▼
                                             [Suggest Assets & Append to Watchlist]

---------------------------------------------------

[User: 'Is AAPL safe to buy today?']
  │
  ▼
{Skill: stock-sentiment-screener}
  │
  ▼
[Search Web for Company News]
  │
  ▼
[Classify Sentiment & Warn of Red Flags]
```

---

## 📘 Concrete Usage Guide

### Getting Started (Day 1)
**Prerequisites:**
* **Node.js**: Version `22.5.0` or higher is strictly required. This ensures the system can utilize the native `--experimental-sqlite` module, keeping the agent scripts completely dependency-free.

1. **API Keys**: Ensure your `.env` file at the workspace root contains a valid `EODHD_API_KEY=your_key_here`.
2. **Initial Import**: Download your `Transaktionsexport.csv` from Trade Republic and place it in the `inbox/` folder.
   * *Prompt*: *"I've uploaded my initial transaction export. Please update my portfolio."*
3. **Define Strategy**: 
   * *Prompt*: *"I'd like to create my new trading strategy."* 
   * The agent will guide you through a 6-part interview covering everything from asset allocation to rebalancing rules.
4. **Build Watchlist**:
   * *Prompt*: *"Can you analyze my portfolio gaps and suggest some new assets for my watchlist?"*

### Daily / Weekly Interactions
Interact with the agent naturally using these common prompts to trigger the optimized skills:

* **"Please audit my portfolio."**
  *(Triggers `audit-portfolio`. The agent will tell you exactly what trailing stops to adjust or if any positions have breached your hard stop-losses).*
* **"Are any of my watchlist targets hit?"**
  *(Triggers `monitor-watchlist`. The agent checks live data against your preset entry prices).*
* **"What is the general market sentiment today?"**
  *(Triggers `analyze-market-sentiment`. Excellent to run before executing new trades).*
* **"Monitor triggered a buy for NVDA. Can you screen the recent news?"**
  *(Triggers `stock-sentiment-screener`. A vital final sanity check before you open your broker app).*
* **"I uploaded my latest Trade Republic export."**
  *(Triggers `update-portfolio` and runs a background drift analysis to ensure you aren't straying from your strategy).*

### Reviewing Logs
Every time the agent takes an action or modifies a file, it appends a standardized timestamp to `logs/execution-log.md`. If you are ever curious about what the agent did while you were away, check this file.
