# ClientFlow AI

An interactive demo of a customer operations platform for a telecom company. It follows one complaint from the customer's phone to triage, agent reply, escalation, resolution and the executive dashboard.

**[Open the live demo](https://clientflow-ai-demo.vercel.app)** or go straight to the [guided tour](https://clientflow-ai-demo.vercel.app/demo), which takes about 90 seconds.

> [!NOTE]
> This is a portfolio demo. NOVA TELECOM, its customers, tickets and incidents are fictional. Flow AI is a rule-based simulation that runs in your browser: it calls no AI model, and no message is ever sent.

![Admin console with ticket totals, SLA compliance, satisfaction score and charts](docs/images/admin-overview.png)

## Try it by role

| Role | Page | What you can do |
| :-- | :-- | :-- |
| Customer | [`/customer`](https://clientflow-ai-demo.vercel.app/customer) | Open a ticket, follow the conversation, rate the result |
| Agent | [`/agent`](https://clientflow-ai-demo.vercel.app/agent) | Review the suggested reply, then approve, edit or reject it |
| Supervisor | [`/supervisor`](https://clientflow-ai-demo.vercel.app/supervisor) | Balance workload and handle escalations |
| Executive | [`/admin`](https://clientflow-ai-demo.vercel.app/admin) | Read KPIs, the incident map, SLA policies and the audit log |

All four views share the same data, so an action in one appears in the others.

## What it demonstrates

**A person approves every reply.** Flow AI suggests a category, priority, department, sentiment and answer. The agent makes the decision, and the audit log records it.

![Agent workspace with a ticket, its SLA timer and a suggested reply waiting for approval](docs/images/agent-workspace.png)

**SLA deadlines you can test.** Each priority has its own response and resolution targets. The clock controls move time forward by 30 minutes or 2 hours, so you can watch a ticket approach its deadline and escalate.

**Related complaints become one incident.** Outage tickets are grouped by city on a map of Mauritania.

![Map of Mauritania with incidents by city and the tickets grouped in Nouakchott](docs/images/operations-map.png)

**Arabic first.** The interface switches between Arabic (right to left), French and English without losing your place. Sample tickets are written in Arabic.

## Run it locally

You need Node.js 20.9 or newer.

```sh
git clone https://github.com/cheikhMoustaph/clientflow-ai-demo.git
cd clientflow-ai-demo
npm ci
npm run dev
```

Open <http://localhost:3000>. There are no environment variables, accounts or API keys to set up.

| Command | Purpose |
| :-- | :-- |
| `npm test` | Run 11 tests for triage, SLA, analytics and seed data |
| `npm run typecheck` | Check types |
| `npm run lint` | Run ESLint |
| `npm run build` | Create a production build |

## How it works

The app uses Next.js 16, React 19, TypeScript and Tailwind CSS 4, with Recharts for charts.

| File | Responsibility |
| :-- | :-- |
| [`lib/flow-ai.ts`](lib/flow-ai.ts) | Keyword-based triage in Arabic, French and English |
| [`lib/sla.ts`](lib/sla.ts) | SLA policies and deadline calculation |
| [`lib/analytics.ts`](lib/analytics.ts) | KPIs calculated from the tickets |
| [`lib/seed-data.ts`](lib/seed-data.ts) | 1,000 fictional customers and 1,500 tickets |
| [`lib/store.tsx`](lib/store.tsx) | Shared state, saved in your browser |

## Limits

- Changes stay in your browser. There is no server database, and **Reset Demo** restores the original data.
- Roles are open to everyone, with no sign-in or server-side permissions.
- A production version would need a backend, authentication, real messaging channels and a tested AI model.

## Credits and use

Wilaya boundaries come from [geoBoundaries](https://www.geoboundaries.org). No open-source license is included, so please ask before reusing the code.

Built by [Cheikh Moustaph](https://cheikhmoustaph.com).
