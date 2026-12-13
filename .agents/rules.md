# Workspace Rules — Portfolio Workbench

1. **Single Source of Truth:** All copy, metrics, projects, traces, and links MUST come from `src/data/CONTENT_SCHEMA.json`. Never hardcode fake projects, placeholder testimonials, or Lorem Ipsum.
2. **Design Lock:** `DESIGN.md` is authoritative. Never introduce raw hex colors outside `src/styles/tokens.css`, purple/indigo gradients, glassmorphic cards, or 3-column generic icon-card grids.
3. **Strict File Ownership:** Subagents may edit ONLY their assigned directories. Shared contracts (`src/data/types.ts`, `src/styles/tokens.css`, `src/state/workbenchStore.tsx`) are locked in Phase 1 before parallel subagents spawn.
4. **Skill Routing & Negative Triggers:**
   - Use `impeccable` (`.agent/skills/impeccable`) for layout hierarchy, contrast, and deterministic slop checks.
   - Use `emil-design-eng`, `choreograph`, and `animation-performance` for micro-interactions, layout transitions, and 60fps/reduced-motion discipline.
   - Use `playwright-cli` strictly in verification phases.
5. **Bounded QA Protocol (Anti-Loop Cap):**
   - Run deterministic gates (`tsc --noEmit`, `npm run build`, `node scripts/slop_lint.mjs`, `node scripts/verify_portfolio.mjs`) first.
   - Visually inspect captured screenshots in **1 batched pass** (desktop + mobile together).
   - Apply **at most 1 batched polish/fix pass**.
   - Re-run verification **at most 1 confirmation pass**.
   - Never enter an unbounded polish loop. Exit cleanly once all gates pass or after the confirmation pass.