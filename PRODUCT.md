# PRODUCT.md — AI Systems Workbench Portfolio

## Purpose
Personal engineering portfolio for Kushal Pandey (AI / ML Engineer) built as an operable mission-control workbench (`sys://workbench`). Visitors inspect and operate live local-first AI architectures, voice pipelines, GPU observability topologies, and fine-tuning systems instead of reading static resume bullets.

## Target Audience
AI/ML engineering teams, technical founders, principal engineers, and recruiters evaluating local-first LLM inference, streaming voice systems, agentic orchestration, and GPU DevOps craft.

## Core Modules
1. **Workbench Shell & Command Palette (`Cmd/Ctrl+K`):** Persistent top telemetry bar, module rail (mobile bottom dock), and fuzzy command/CLI router bound to `cliCommands`.
2. **System Architecture DAG (`Systems`):** Clickable and keyboard-navigable SVG pipelines for all 5 systems in `CONTENT_SCHEMA.json` with Node Inspector Drawer, invariants, benchmarks, and mobile vertical pipeline fallback.
3. **Execution Trace & Eval Replay (`Traces`):** Step-through latency waterfall with scrubber, play/pause, and failure-injection recovery toggle.
4. **Interactive Parameter Sandbox (`Sandbox`):** Real-time Local Voice & GPU Inference Simulator bound to `sandbox.controls` (`sttChunkMs`, `ragTopK`, `quantBits`) displaying deterministic TTFA, VRAM, and throughput telemetry with a 60fps SVG/Canvas sparkline.
5. **Telemetry & Wireframe Inspector HUD (`Shift+D`):** Toggleable live FPS, DOM node count, viewport dimensions, wireframe layout hairlines, and state event bus log.
6. **Commit-Style Experience Log & Specs (`Log` / `Specs`):** Chronological engineering history plus structured technical skills, education, certifications, and verified links/resume download from `src/data/CONTENT_SCHEMA.json`.

## Non-Goals
- No CMS, backend database, or external API keys required at runtime.
- No marketing fluff, fake testimonials, or uninspectable static project cards.