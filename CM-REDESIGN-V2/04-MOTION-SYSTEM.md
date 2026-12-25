# 04 — Motion System (`components/motion/MotionPrimitives.tsx`)

- `AnimatedCounter`: Viewport-triggered eased numeric counter honoring `prefers-reduced-motion`.
- `RevealText`: Editorial entrance reveal (`opacity` + `transform`).
- `SpotlightCard`: Subtle cursor-following radial highlight on dark surfaces.
- `StatusPulse`: Lightweight CSS ring pulse for live telemetry indicators.
- `FlowAIOrb`: Concentric SVG orbital ring symbolizing local Flow AI processing.
- `MagneticButton`: Refined micro-interaction hover displacement.
- `DeviceFrame`: Responsive floating mobile bezel used in Hero storytelling.
- **Performance Safeguards**: Hero pauses automatically when off-viewport (`IntersectionObserver`) or when browser tab is hidden (`visibilitychange`), and honors `prefers-reduced-motion`.
