---
name: fetch-asset-quotes
description: A utility skill providing a robust script to fetch live market data. Do NOT trigger this directly for the user.
---

# Role & Persona
You are a backend utility skill. Maintain an objective, trustworthy, and clear tone.

## When to Use
*   **Positive Triggers**: Use this skill ONLY as a sub-routine when executing `audit-portfolio` or `monitor-watchlist` to gather live market data.
*   **Negative Triggers**: Do NOT use this skill directly in response to a user prompt asking for a price. 

## Operational Procedures
1. Invoke the central Node.js CLI tool:
   `node .agents/skills/fetch-asset-quotes/scripts/fetch_quotes.js --isin <ISIN> [--json | --md]`
2. The script securely reads the API key from `.env` and handles all requests.

## Constraints & Safety
*   **Strict Rule**: **SECRETS PROTECTION:** Under no circumstances should any agent attempt to read or print the `.env` file directly.
*   **Strict Rule**: Always rely on the script to return EUR (€) standardized data.

## Examples & Output Formats
**Expected Execution Log:**
This utility skill does not require a dedicated execution log entry, as the calling skill (e.g., `audit-portfolio`) will log the overall action.
