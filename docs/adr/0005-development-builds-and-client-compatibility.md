---
created: 2026-12-01
status: active
tags:
  - delivery
  - versioning
  - compatibility
supersedes: []
related: []
---

# Development builds and client compatibility

Approval: agreed decisions approved by maintainer dictation on 2026-12-01 during PT-4 refinement. Open questions below remain unapproved and must be resolved before dependent implementation.

## Context

Panteon needs a simple delivery foundation while developing toward MVP. The gateway and web application need container images, and installed mobile clients can lag behind gateway updates. Formal releases and exact build equality would impose unnecessary coordination during this phase.

The original PT-4 scope included release automation and deployment environments. The maintainer narrowed it to development builds, container publishing, and version compatibility foundations. This record captures that revised direction rather than introducing a production release process.

## Decisions

### Trunk development and container delivery

Use pull requests targeting `main`. Run the Gateway test suite whenever such a pull request is opened or synchronized. Gateway is the only application whose tests are included in this pipeline. Do not manually run linting or typecheck the documentation site.

Build and publish gateway and web container images on pushes to `main`, including merges. Use GitHub Container Registry (GHCR). Add the application Dockerfiles as part of PT-4; do not make formal releases a prerequisite for image delivery.

Helm charts, deployments, and environment rollout configuration are outside this issue. Defer automated release tooling, generated changelogs, and formal GitHub Releases until there is a concrete need.

### Development versions

Use the version shape `0.0.0-dev.N` before MVP, where `N` identifies the development build. The three numeric components are major, minor, and patch; `dev.N` is the prerelease portion.

Clients and gateway must expose enough version information to assess compatibility. The exact counter allocation, retry behavior, shared build metadata mechanism, and additional image tags are open implementation decisions, not approved by this record.

### Client compatibility

Apply these intended compatibility rules:

| Client | Required gateway version match | Components ignored |
|---|---|---|
| Web | Major and minor | Patch and prerelease |
| Mobile | Major | Minor, patch, and prerelease |

For example, against gateway `1.3.5`, web `1.3.x` and mobile `1.x.x` meet the policy. Mobile compatibility is intended to survive gateway minor upgrades; a breaking mobile contract requires a major change. A breaking web contract requires at least a minor change.

These are Panteon's explicit compatibility rules, including during major version zero. They are not an inference that all SemVer major-zero versions are compatible. While the numeric base remains `0.0.0`, prerelease build differences alone cannot identify incompatibility.

Until MVP, treat compatibility checks as advisory. Temporary glitches and compatibility deviations are expected. A mismatch may be reported for diagnosis but must not block client access, builds, publication, or deployment. This exception does not make failed tests or failed container builds successful.

## Rationale

Building and publishing together produces usable artifacts for each main build without release ceremonies. GHCR keeps container delivery alongside the GitHub repository. The development prerelease suffix identifies the early stage without requiring a release decision after every merge.

Different compatibility granularity reflects client update costs: web clients can refresh readily, while installed mobile clients must tolerate a broader range of gateway versions. Advisory reporting keeps that policy visible without turning expected pre-MVP instability into a delivery blocker.

## Alternatives considered

| Alternative | Reason for deferral or rejection |
|---|---|
| Build images only after formal releases | Adds a release step before development artifacts can be used. |
| Build without publishing | Validates packaging but does not deliver an image for use. |
| Changesets or semantic-release immediately | Introduces release management before the project needs formal releases. |
| Require exact client/gateway build equality | Forces unnecessary client updates, especially for installed mobile clients. |
| Block incompatible clients before MVP | Expected temporary deviations would interrupt development and use. |
| Separate API compatibility version now | Adds another version concept; use the agreed application major/minor policy first. |

## Consequences

- Main builds produce development artifacts rather than stable release promises.
- Clients need embedded version metadata and the gateway needs an accessible version contract; those are subsequent implementation slices.
- Version comparisons cannot prove behavior is compatible. Expected pre-MVP deviations remain diagnosable rather than blocking.
- Container delivery does not deploy the application. Deployment remains separately authorized work.
- The pre-MVP tolerance and formal release strategy must be revisited at MVP. MVP does not by itself mandate version `1.0.0`.

## Open decisions

- How `N` is allocated and shared across artifacts, including the treatment of retries and rebuilds of the same commit.
- Additional source-identity or moving image tags and their update rules.
- The concrete gateway version API and client presentation of advisory mismatches.
- Registry package visibility and target container platforms.

Resolve these with the maintainer before the corresponding implementation slice. This record does not implicitly approve the earlier recommendations on shared counters, retry reuse, or additional tags.
