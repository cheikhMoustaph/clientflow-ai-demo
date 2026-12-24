# 11 — Remaining Issues & Production Roadmap

## Known Demo Limitations (By Design)
1. **Browser-Scoped Storage**: Changes persist locally in `localStorage` (`clientflow_ai_demo_state_v1`) and synchronize across browser tabs; there is no remote production database.
2. **Simulated AI Engine**: Flow AI runs deterministically in-browser without external LLM APIs. For production, it can be connected to a private enterprise model gateway with human-in-the-loop approval.
3. **Simulated Messaging**: Outbound replies update the connected customer portal only; no real SMS, email, WhatsApp, or telephony messages are sent.
4. **Role Simulation**: Role switching (`/customer`, `/agent`, `/supervisor`, `/admin`) is open for portfolio demonstration without SSO/JWT login gates.
5. **Fictional Operations Map**: Outage pins on the stylized Mauritania SVG map are purely fictional demo events.

## Recommended Next Steps for Production
- Connect PostgreSQL / Supabase / Enterprise API backend with Row-Level Security.
- Add SSO/OIDC authentication and server-enforced RBAC.
- Integrate official email/WhatsApp Business/IVR webhooks.
- Add automated Playwright CI visual regression suite across all viewports.
