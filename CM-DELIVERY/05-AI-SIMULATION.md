# 05 — Flow AI Simulation Engine

## Design Principle
Flow AI (`lib/flow-ai.ts`) is a **100% local, deterministic simulation engine**. It performs zero external API requests and never transmits messages externally.

## Capabilities
- **Arabic / French / English Normalization**: Handles Arabic diacritics and letter variants (`أ/إ/آ`, `ة/ه`, `ى/ي`).
- **Classification & Routing**: Maps keywords to the 8 ticket categories and 5 departments (elevating corporate/VIP segments automatically).
- **Priority & Sentiment Scoring**: Flags frustrated, negative, neutral, and positive messages.
- **Repeated Complaint Detection**: Cross-checks customer history and city-level active outages.
- **KB Grounding**: Matches against the 25 built-in articles (`lib/kb-articles.ts`). If no relevant article matches, Flow AI flags `fallbackToHuman = true` and recommends human review instead of fabricating answers.
- **Agent Controls**: Accept & send (simulated), Edit before send, Reject suggestion, or Escalate to supervisor.
