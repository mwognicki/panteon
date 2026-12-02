# Agent entry point

Panteon is a personal agentic AI application: a Kubernetes-hosted gateway and agent workloads, with an iPhone application and private access through Tailscale. Product intent lives in [README.md](README.md) and the [functional specification](docs/functional/README.md).

## Working agreement

- Follow `maintainer-interaction` for every interaction. The maintainer owns architecture; execute named work and stop at the instruction boundary. An instruction-driven run uses one instruction per commit.
- Start research here, then follow relevant area guidance. Skills live in `.agents/skills/`; `.codex/skills` and `.opencode/skills` are relative symlinks to that shared directory.
- Architecture remains subject to maintainer approval. Use ADRs selectively for architectural decisions with meaningful context, rationale, alternatives, or trade-offs; approval alone does not require an ADR.
- Keep initial stack choices in technical specifications, outside reusable skills.
- Follow [ADR 0005](docs/adr/0005-development-builds-and-client-compatibility.md) for versioning all Panteon artifacts.

## Toolchain

Use asdf-managed tools with its shims first on `PATH`. Follow the suggested development versions in [.tool-versions](.tool-versions) and the pnpm version pinned by `packageManager` in [package.json](package.json). If shims are unavailable, inspect `asdf current` and use `asdf exec` rather than an application-bundled runtime. Do not install tools or change machine defaults without maintainer authorization; use `asdf set` for authorized version selection.

## Workspace boundaries

Product code is primarily TypeScript. Use `apps/` for runnable applications, `packages/` for reusable libraries and shared tooling, and `infra/` for infrastructure. Do not add language-first directories or scaffold future members.

| Entry point | Purpose |
|---|---|
| [docs/AGENTS.md](docs/AGENTS.md) | Specifications, decisions, references, and operational documentation |
| [Functional specification](docs/functional/README.md) | Product capabilities and vocabulary |
| [Technical specification index](docs/technical/README.md) | Initial technical specifications |
| [Documentation application](apps/docs/content/intro.mdx) | User/operator guides and contributor documentation under Internals |
| [Web application](apps/web/AGENTS.md) | React web frontend for Panteon |
| [Gateway application](apps/gateway/AGENTS.md) | NestJS gateway: entry point to the agent application |
| [Mobile application](apps/mobile/AGENTS.md) | React mobile frontend: static build, Capacitor-ready |
| [Infrastructure](infra/AGENTS.md) | Docker Compose deployment and Kubernetes Helm chart |
| [GitHub Actions](.github/workflows/AGENTS.md) | Test checks, build orchestration, and publication workflows |

## Guidance boundaries

This file is a research entry point and high-level map. Area and application guidance owns local purpose, commands, contracts, and conventions. Add an `AGENTS.md` when an area or member lands; leaf and utility directories need none. Update affected guidance in the same change when ownership, paths, or durable conventions change.

Document existing structure rather than proposed applications. Keep deployment status, acceptance evidence, outstanding operational work, versions, and progress reports out of guidance. Link to source configuration or the relevant system documentation rather than copying it here.

This repository is public. Guidance and documentation must be self-contained and must not name private source projects, link to their paths, or expose their internal details.

## Documentation scope

Give each fact one authoritative home: functional specifications own product behavior, `docs/technical/` holds initial technical specifications, guidance owns agent navigation and working conventions, and ADRs own architectural reasoning. Ongoing user/operator documentation belongs in the documentation application; implementation details and contributor/maintainer material belong in its Internals section. Do not duplicate that material in the initial specifications.

Do not create or populate `docs/operations/`. Do not commit implementation plans, progress reports, validation-run records, agent activity logs, or maintainer conversations as documentation. Keep temporary work context in chat or the issue tracker. Do not expose internal coordination terminology in user-facing documentation or published change-request text. These boundaries override skill instructions that would otherwise place work records in the repository.

Link only where navigation requires it; do not repeat decisions or add parallel references across all layers. Initial stack selections and preferences without architectural reasoning do not need ADRs. A comparison of alternatives and the reasons for choosing one can warrant an ADR. Routine presentation changes do not trigger ADRs, specification edits, or guidance updates unless they actually change the corresponding contract. This scope overrides broader skill requirements to document every change.
