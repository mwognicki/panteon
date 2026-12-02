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

Approval: decisions approved by maintainer dictation on 2026-12-01 during PT-4 refinement, including the subsequent registry, tagging, build counter, platform, and version API decisions.

Amendment approval: conditional tests and affected-application publishing approved by maintainer dictation on 2026-12-02.

Amendment approval: shared development versioning across all Panteon artifacts, including Helm charts, approved by the maintainer on 2026-12-02.

## Context

Panteon needs a simple delivery foundation while developing toward MVP. The gateway and web application need container images, and installed mobile clients can lag behind gateway updates. Formal releases and exact build equality would impose unnecessary coordination during this phase.

The original PT-4 scope included release automation and deployment environments. The maintainer narrowed it to development builds, container publishing, and version compatibility foundations. This record captures that revised direction rather than introducing a production release process.

## Decisions

### Trunk development and container delivery

Use pull requests targeting `main`. Run the Gateway test suite when relevant gateway code, tests, configuration, or workspace dependencies change. Documentation-only and isolated frontend changes skip Gateway tests. Gateway is the only application whose tests are included in this pipeline. Do not manually run linting or typecheck the documentation site.

Build and publish only affected gateway and web container images on pushes to `main`, including merges. Follow workspace dependencies when selecting affected applications. Documentation-only and isolated mobile changes must not publish unrelated images. Shared root build configuration and dependency resolution changes conservatively affect all applications. Manual dispatch can force a run. Unchanged applications retain their existing artifacts and versions; the compatibility policy ignores prerelease build differences. Use GitHub Container Registry (GHCR) with public image visibility. Target Linux AMD64 (`linux/amd64`) initially. Add the application Dockerfiles as part of PT-4; do not make formal releases a prerequisite for image delivery.

Helm charts and deployments were outside PT-4. Chart publication follows the shared artifact versioning below; environment rollout remains separately scoped. Defer automated release tooling, generated changelogs, and formal GitHub Releases until there is a concrete need.

### Development versions

Use the version shape `0.0.0-dev.N` before MVP, where `N` identifies the development build. The three numeric components are major, minor, and patch; `dev.N` is the prerelease portion.

Assign one shared development version to the artifacts of each main delivery workflow run. Use an increasing workflow build counter for `N`. Retries of the same run retain its version; a new run receives a new number, including when rebuilding the same commit.

This policy governs every Panteon-owned delivery artifact: application images, Helm charts, and future packaged clients or libraries. New artifact publishers join the shared delivery identity instead of introducing a separate counter or manually advancing major, minor, or patch before MVP. Third-party dependencies and backend images retain their upstream versions.

Keep the existing main delivery workflow identity and counter. It generates build metadata once and supplies the same version to each selected publisher. Publish a chart when chart inputs change or application images are delivered; chart-only changes do not require application image rebuilds. Published chart `version` and `appVersion` both receive the shared development version during packaging. They do not have an independent stable-release sequence. Artifacts that are unchanged keep their previously published version, so a chart delivery does not imply a new image tag exists for every application.

Source package manifests use `0.0.0` as a development placeholder. Local generated application metadata and unpackaged chart metadata use `0.0.0-dev.0`. Published versions require a positive build number from the delivery workflow. Neither source placeholders nor documentation examples authorize a release or a manual version bump. Documentation is delivered from its source commit and describes published artifact versions without defining another version sequence.

Publish each image with its development version tag and a commit SHA tag. Images built from `main` also receive the moving `latest` tag. Do not publish a `main` tag. Version tags distinguish workflow runs; commit SHA tags identify source and may be republished when a new run rebuilds that commit. Retries reuse their existing tags.

Clients and gateway must expose enough version information to assess compatibility. Expose the gateway application version and source SHA through a small GraphQL query. Implement that query in PT-22, outside PT-4; the delivery foundation supplies its build metadata.

### Client compatibility

Apply these intended compatibility rules:

| Client | Required gateway version match | Components ignored |
|---|---|---|
| Web | Major and minor | Patch and prerelease |
| Mobile | Major | Minor, patch, and prerelease |

For example, against gateway `1.3.5`, web `1.3.x` and mobile `1.x.x` meet the policy. Mobile compatibility is intended to survive gateway minor upgrades; a breaking mobile contract requires a major change. A breaking web contract requires at least a minor change.

These are Panteon's explicit compatibility rules, including during major version zero. They are not an inference that all SemVer major-zero versions are compatible. While the numeric base remains `0.0.0`, prerelease build differences alone cannot identify incompatibility.

Until MVP, treat compatibility checks as advisory and show a nonblocking warning in clients when a mismatch is detected. Temporary glitches and compatibility deviations are expected. A mismatch must not block client access, builds, publication, or deployment. This exception does not make failed tests or failed container builds successful.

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
- Clients need embedded version metadata. The gateway GraphQL version query is separately tracked and excluded from PT-4; client warning integration depends on that API becoming available.
- Public containers can be pulled without registry credentials. Container contents must be suitable for public distribution.
- AMD64 is the initial container target; other architectures require a later extension.
- `latest` is a convenience pointer, not a reproducible build identity. Use the development version to identify a specific workflow build.
- Version comparisons cannot prove behavior is compatible. Expected pre-MVP deviations remain diagnosable rather than blocking.
- Container delivery does not deploy the application. Deployment remains separately authorized work.
- The pre-MVP tolerance and formal release strategy must be revisited at MVP. MVP does not by itself mandate version `1.0.0`.
