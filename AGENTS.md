# VaultEdge Protocol — AGENTS.md (Concise)

This is a Turbo monorepo (Yarn workspaces + Turborepo) under `packages/`. Main contracts live in `packages/hardhat`, are
deployed via `packages/hardhat-deployment`, and legacy tests live in `packages/hardhat-tests-gravita`. Contract
ABIs/addresses are symlinked/exported to other packages via the shared `@ve/contracts` package.

## Root quickstart

- Install: `yarn install` (Node >= 20.18.3, Yarn 3.2.3)
- Build all: `yarn build`
- Test all: `yarn test` (gas tests: `yarn test:gas`)
- Lint all: `yarn lint`
- Dev (full stack): `yarn start:full`
  - Spins up Hardhat node, deploys contracts, starts Next.js (FE) and NestJS (BE)
- Docs: `yarn docs` (build: `yarn docs:build`)

Root sequence for local full-stack testing:

- `yarn compile && yarn chain && yarn deploy && yarn start`
- Shortcut: `yarn start:full`

## Contracts flow (essentials)

- Develop in `packages/hardhat` (Hardhat + Foundry tests). Common commands:
  - `yarn workspace @se-2/hardhat compile`
  - `yarn workspace @se-2/hardhat test`
  - `yarn workspace @se-2/hardhat coverage` / `test:gas`
  - Local node: `yarn chain`
- Deploy from `packages/hardhat-deployment` (scripts, envs, networks). Root deploy helper: `yarn deploy`.
- Legacy tests in `packages/hardhat-tests-gravita` (kept for reference/regression).
- Artifacts/ABIs are consumed by FE/BE via `@ve/contracts` (symlinked/build outputs) — do not copy ABIs manually.

## Package roles

- `packages/nextjs`: Next.js app; uses contract types from `@ve/contracts`.
- `packages/backend`: NestJS API; reads chain via viem; env example in `packages/backend/.example.env`.
- `packages/contracts` (`@ve/contracts`): shared TS exports of ABIs/addresses/helpers generated from Hardhat outputs.
- `packages/docs-site`: Docusaurus docs (this site).

CI runs build/lint/test via Turbo. Never commit secrets; use `.env` files locally.

## Quality protocol: RIPPER-6

Follow the RIPPER-6 development methodology to maintain quality and consistency across changes. See
`packages/docs-site/docs/development/02-ripper-6-mode.md` for details.

- Modes: RESEARCH → INNOVATE → PLAN → EXECUTE → REVIEW → COMMIT
- Guardrails (strict): always declare your current mode; only switch modes with explicit signals (e.g., "ENTER PLAN
  MODE"); no implementation outside EXECUTE; REVIEW enforces QA checkpoint.
- Quick Keys: ERM (Enter Research Mode), EIM (Enter Innovation Mode), EPM (Enter Plan Mode), EEM (Enter Execute
  Mode),EQM (Enter Review Mode), ECM (Enter Commit Mode)
- QA checkpoint (in REVIEW): run lint, type checks, tests; compare implementation to plan; verify milestone completion.
- Project plan (required in PLAN): create `PROJECT-PLAN_YYYYMMDD_<TASK-NAME>.md` capturing milestones with checkboxes,
  owners, and acceptance criteria. Example:
  - [ ] Milestone 1 — Compile contracts on HH; AC: CI green on compile
  - [ ] Milestone 2 — Unit tests for PSM; AC: coverage ≥ 80%
  - [ ] Milestone 3 — Deploy to localhost; AC: smoke tests pass Store the plan alongside the work (root or relevant
        package) and update it as the single source of truth during EXECUTE/REVIEW.
