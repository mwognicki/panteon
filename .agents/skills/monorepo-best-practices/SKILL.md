---
name: monorepo-best-practices
description: Load when changing workspace packages, dependency boundaries, task orchestration, or caching in a TypeScript monorepo.
---

# Monorepo Best Practices

Stack preferences and concrete layout choices belong in repository guidance or maintainer-approved architecture records, outside skills.

- Separate runnable applications from reusable libraries. Consume libraries through public exports; avoid importing other applications.
- Keep package names, directory names, workspace discovery, and dependency declarations consistent.
- Share tooling configuration across packages where useful.
- Package scripts run local tools; root pipelines coordinate tasks. Avoid recursive pipeline invocation.
- Declare task dependencies explicitly; dependency management and task orchestration have separate responsibilities.
- Cache deterministic work with all relevant inputs, dependency files, environment variables, and restorable outputs declared.
- Give tasks depending on live services an explicit cache policy.
- Omit unnecessary task stages instead of adding success-only placeholders.
- Add packages only for requested work. For a primarily TypeScript project, do not preemptively introduce language-first trees, additional language managers, or non-TypeScript shims.
- Language skills own conventions within packages. Tooling, frameworks, runtimes, and service boundaries remain maintainer decisions.
- Keep project-local skills in `.agents/skills/`, with harness-specific directories linked to that shared location.
