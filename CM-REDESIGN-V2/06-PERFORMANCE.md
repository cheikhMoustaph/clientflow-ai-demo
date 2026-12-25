# 06 — Performance & Accessibility Safeguards (V2)

- **GPU-Friendly Animations**: All Motion and CSS animations prioritize `transform` and `opacity` to prevent layout thrashing on mid-range mobile phones.
- **Viewport & Visibility Gating**: `CinematicHero` observes visibility with `IntersectionObserver` and listens to `document.visibilitychange`, pausing its 18s sequence when off-screen or backgrounded.
- **Reduced Motion**: Honors `@media (prefers-reduced-motion: reduce)` globally and inside `AnimatedCounter` and `CinematicHero`.
- **Manual Controls**: Visitors can Pause, Play, Replay, or jump directly to any of the 6 Hero scenes.
- **Zero Heavy Media**: Zero videos, zero audio, zero external stock photos, zero third-party AI requests.
