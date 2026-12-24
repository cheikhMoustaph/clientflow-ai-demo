# 07 — Security & Privacy Review

- **Zero Real Data**: Exclusively fictional Nova Telecom records (`@novatelecom.demo`).
- **Zero External Communication**: No email, SMS, WhatsApp, telephony, or webhook dispatch.
- **Zero External AI Calls**: Flow AI executes deterministically in the browser.
- **Input Validation**: Forms validated with `zod` schemas (`lib/validation.ts`).
- **Output Escaping**: CSV and Excel SpreadsheetML exports properly escape delimiters and XML entities.
- **Role Isolation Disclosure**: Clear disclosure banner present across all routes explaining that roles are simulated for portfolio demonstration.
- **No Exposed Secrets**: Zero API keys, tokens, or `.env` credentials required or committed.
