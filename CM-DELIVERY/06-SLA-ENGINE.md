# 06 — SLA Engine

## Default Fictional Demonstration Policies (`lib/sla.ts`)
| Priority | First Response Target | Resolution Target | Warning Threshold | Auto-Escalate |
| --- | --- | --- | --- | --- |
| Critical | 15 minutes | 2 hours (120m) | 70% | Enabled |
| High | 30 minutes | 4 hours (240m) | 75% | Enabled |
| Medium | 2 hours (120m) | 12 hours (720m) | 80% | Enabled |
| Low | 8 hours (480m) | 48 hours (2880m) | 85% | Disabled |

## Features
- Live countdown badges and progress bars (`components/ops/SlaBadge.tsx`).
- Pause/resume tracking when ticket status enters `waiting_customer`.
- Simulated Time Control (`+30m`, `+2h`, reset) inside the global portal header, `/demo`, and `/admin` SLA module to demonstrate breach and auto-escalation without waiting hours.
- All time jumps are clearly labeled as simulated time.
