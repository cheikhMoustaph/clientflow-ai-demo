# 02 — System Architecture

## Overview
ClientFlow AI is a fully isolated, client-side enterprise SaaS demonstration built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Recharts**, **Lucide React**, and **Zod**.

## Layered Architecture
1. **Domain & Engines (`lib/`)**:
   - `types.ts`: Strongly typed schema for tickets, customers, staff, SLA policies, incidents, KB, automations, audit logs, and Flow AI analysis.
   - `seed-data.ts`: Deterministic PRNG (`mulberry32`) generating 1,000 customers, 1,500 tickets across 6 months, 20 agents, 4 supervisors, 5 departments, 7 incidents, and 8 automation rules.
   - `flow-ai.ts`: Zero-cost deterministic local AI simulation engine (classification, sentiment, priority, KB retrieval, repeated complaint detection, escalation recommendation, AR/FR/EN replies).
   - `sla.ts`: Configurable SLA engine with live countdowns, warning thresholds, pause/resume on `waiting_customer`, breach detection, and virtual simulated clock.
   - `analytics.ts`: Pure reconciliation functions calculating every executive KPI and chart series directly from underlying tickets.
   - `exports.ts`: Safe CSV, RTL-aware Excel (SpreadsheetML `.xls`), and print/PDF export utilities with demo watermark.
   - `store.tsx`: React Context + quota-safe `localStorage` overlay persistence + cross-tab `storage` event synchronization.
2. **Presentation (`app/` & `components/`)**:
   - Public Marketing Routes: `/`, `/features`, `/solutions`, `/how-it-works`, `/contact`.
   - Operational Portals: `/demo`, `/customer`, `/agent`, `/supervisor`, `/admin`.
   - Reusable Components: `ClientFlowLogo`, `PortalShell`, `SiteHeader`, `SiteFooter`, `SlaBadge`, `MauritaniaIncidentMap`, `AnalyticsCharts`.
