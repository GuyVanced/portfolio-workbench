# DESIGN.md — Computer-Native AI Engineering Workbench

## 1. Surface Mode & Aesthetic Thesis
- **Impeccable Mode:** Hybrid **Experience + Operate**. The portfolio *is* an operable precision instrument—closer to Teenage Engineering field hardware, Linear's command surfaces, and Chrome DevTools than a marketing landing page.
- **Voice:** Terse, empirical, mechanical clarity. Let real architecture topologies, latency budgets, and deterministic invariants carry authority. Zero marketing fluff.

## 2. Color System (Restrained Instrument Palette)
Default to **Carbon Studio Dark** with a verified **Drafting Paper Light** toggle (`data-theme="dark|light"`). Every color maps to semantic CSS custom properties—zero raw hex literals inside components.

### Dark Theme (Default)
- `--bg-canvas`: `#0A0B0D` (neutral obsidian, zero purple/blue SaaS tint)
- `--bg-surface`: `#111317` (instrument panel base)
- `--bg-elevated`: `#181B21` (hover/inspector surface)
- `--border-subtle`: `rgba(255, 255, 255, 0.08)` (1px structural hairlines)
- `--border-strong`: `rgba(255, 255, 255, 0.16)` (active focus/selected edge)
- `--text-primary`: `#F2F4F7` (contrast >= 15:1 on canvas)
- `--text-secondary`: `#98A2B3` (contrast >= 7:1 on canvas)
- `--text-muted`: `#667085` (metadata/timestamps only; contrast >= 4.5:1 on surface)
- `--signal-primary`: `#E5A93B` (warm hardware instrument amber — primary active focus & selected paths)
- `--signal-ok`: `#22C55E` (pass/healthy telemetry LED & gate pass)
- `--signal-warn`: `#F59E0B` (fallback/degraded route state)
- `--signal-err`: `#EF4444` (injected failure state only)

### Light Theme (Drafting Paper)
- `--bg-canvas`: `#F4F3EF` (warm archival paper)
- `--bg-surface`: `#FFFFFF`
- `--bg-elevated`: `#EAE8E1`
- `--border-subtle`: `rgba(17, 19, 23, 0.10)`
- `--border-strong`: `rgba(17, 19, 23, 0.24)`
- `--text-primary`: `#111317`
- `--text-secondary`: `#475467`
- `--text-muted`: `#667085`
- `--signal-primary`: `#B45309` (high-contrast burnt amber, >= 4.5:1 on white)

## 3. Typography Pairing (Strictly 2 Families)
- **Technical Sans (`--font-sans`):** `Geist`, `IBM Plex Sans`, system sans-serif — headings, prose explanations, control labels.
- **Instrument Mono (`--font-mono`):** `JetBrains Mono`, `IBM Plex Mono`, monospace — metrics, latencies, code snippets, trace spans, keyboard keycaps (`⌘K`), timestamps.
- **Numeric Discipline:** Apply `font-variant-numeric: tabular-nums` to all counters, latencies, timestamps, and metrics so numbers never jitter during updates.
- **Scale & Rhythm:** Strict 4px base grid (`4 / 8 / 12 / 16 / 24 / 32 / 48px`). No stray pixel values. Crisp typographic hierarchy by size and weight (`600` semi-bold headings, `400` body, `500` mono keycaps)—never highlight single words in headlines with gradient fills.

## 4. Layout, Chrome & Tactile Details
- **Flat Structural Hairlines:** Define zones with `1px solid var(--border-subtle)` and surface step elevation—NOT nested glassmorphic cards or heavy drop shadows.
- **Tactile Press States (Emil Discipline):** Interactive buttons/tabs respond with `active:scale-[0.98]` (`100ms ease-out`), zero sluggish transitions on keyboard navigation, and instant sibling tooltip transitions once one tooltip is open.
- **Custom Browser Chrome:** Thin 6px themed scrollbars, high-contrast `--signal-primary` text selection highlight, crisp 2px offset `:focus-visible` outlines on every interactive control.
- **Motion Choreography:** GPU-composited properties only (`transform`, `opacity`). Enter transitions `180–240ms cubic-bezier(0.22, 1, 0.36, 1)`; exit `120–150ms`. Shared `layoutId` pill indicator for module tabs. Full `@media (prefers-reduced-motion: reduce)` bypass.

## 5. Hard Anti-Slop Ban List (Automated Gate Enforced)
1. ZERO purple/indigo/violet/cyan neon gradients or radial glow blobs (`blur-3xl` background orbs).
2. ZERO glassmorphism (`backdrop-blur` cards-inside-cards).
3. ZERO 3-column generic icon-card feature grids.
4. ZERO tracked-out ALL-CAPS eyebrow labels stacked above every heading.
5. ZERO cheesy hero typewriter animations or CRT scanline green-on-black terminal gimmicks.
6. ZERO stock illustrations, fake testimonial carousels, or Lorem Ipsum placeholders.
7. ZERO read-only static project cards—every project must be inspectable in the DAG/Trace workbench.

## 6. Measurable Craft Floor
- **Contrast:** WCAG 2.1 AA minimum (`>= 4.5:1` body, `>= 3:1` large text/UI controls) in both Dark and Light themes.
- **Layout Stability:** Cumulative Layout Shift (`CLS`) = `0` (`< 0.01` hard cap). Zero horizontal overflow at `1440x900` and `390x844`.
- **Performance:** 60fps interaction budget; production JS bundle gzipped target `< 180 KB` (excluding fonts).
- **Console Purity:** `0` uncaught runtime errors, `0` React hydration/key warnings, `0` 404 asset requests.