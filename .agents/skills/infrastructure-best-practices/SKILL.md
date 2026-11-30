---
name: infrastructure-best-practices
description: "Load when writing, reviewing, or refactoring the Pulumi program, Helm charts, or any Kubernetes deployment in infra/ — Pulumi state, CI deploys, chart contents, cluster topology. Owns the infra area: Pulumi first, Helm charts it deploys, Tailscale/Longhorn defaults."
---

# Infrastructure Best Practices

Style and architecture for the whole `infra/` area: the Pulumi program that owns the cluster, the Helm charts it deploys, and the CI pipeline that triggers it. Renamed from `helm-best-practices` (2026-08) when Pulumi became a first-class citizen of the skill rather than an adaptation footnote. Single file by design; where a rule overlaps with the language skills or `architecture-best-practices`, those own the cross-cutting phrasing; this skill states the infrastructure-specific shape.

## When to use

Load this skill for any change that touches:

- the Pulumi program under `infra/pulumi/`: `Pulumi.yaml`, TypeScript sources, stack configs (`Pulumi.<stack>.yaml`), `package.json`, `tsconfig.json`
- Pulumi state backends, stack lifecycle, secrets handling, imports
- CI/CD wiring that runs `pulumi up` / `pulumi preview` from pipeline jobs
- `Chart.yaml`, `values.yaml`, `values.schema.json`, or per-environment overlays
- chart templates under `templates/` and the `_helpers.tpl` partial
- chart dependencies in `Chart.yaml` and the `charts/` directory
- chart tests (`helm lint`, `helm template`, `helm-unittest`, `ct lint`)
- CI / CD wiring that calls `helm upgrade --install`, `helm-diff`, or `helm secrets`
- Pulumi programs deploying the above: `kubernetes.helm.Release`, `kubernetes.helm.v3.Chart`, and charts rendered to raw manifests

Process, scope, and slice discipline are owned by `maintainer-interaction`. For research-shaped work, follow `deep-research` first. This skill assumes the target cluster, the values layout, and the current program/chart state are already known.

## Pulumi

### Execution model

Pulumi is a CLI engine. `pulumi up` runs wherever the CLI runs — laptop, CI job, operator pod — computes the diff of program (desired state) against recorded state, and applies it through providers. The Kubernetes provider talks to the cluster API server exactly like `kubectl` does: via kubeconfig. **No Pulumi component needs to exist inside the cluster** unless the Kubernetes Operator is deliberately adopted (this project has not adopted it; see "Deploy shape" below).

The program itself is a pnpm workspace member (`infra/pulumi/`, TypeScript), run via `pnpm --dir infra/pulumi exec pulumi <cmd>` from the repository root. `Pulumi.yaml` uses the Node.js runtime with pnpm as its package manager, as decided by ADR 0035.

### State backends

Two classes, selected by `pulumi login <backend-url>` (also `PULUMI_BACKEND_URL` env or `backend.url` in `Pulumi.yaml`):

- **Pulumi Cloud** (default): managed — dashboard, stack/update history, transactional checkpoints. Self-hostable (`pulumi login https://pulumi.example.com`). This project uses the Individual tier (free).
- **DIY**: AWS S3, Azure Blob, GCS, any S3-compatible (Minio/Ceph), PostgreSQL, or local filesystem. You own security, locking, auditing.

Rules:

- **State never contains cloud credentials.** Credentials stay wherever the CLI runs.
- **Secrets in state are encrypted** (`pulumi config set --secret`, or programmatic `pulumi.Output.secret`). Pulumi Cloud default: server-side HSM. Mark exported sensitive outputs with `pulumi.Output.secret` — e.g., a kubeconfig carrying a SA token.
- **State does not auto-refresh.** Out-of-band cluster changes are invisible until `pulumi refresh` / `pulumi up --refresh`. If a resource was hand-edited, refresh before the next up.
- **Backend migration is a command:** `pulumi stack migrate` (CLI ≥ 3.254.0), re-encrypts secrets with the target backend's provider.

### Deploy shape (this project, ADR 0003)

CI deploy jobs run `pulumi up` directly on the project's self-hosted in-cluster GitLab runner. Each job joins the tailnet as an ephemeral node and reaches the API server through the tailnet endpoint using the namespace-scoped CI kubeconfig; the in-cluster Kubernetes service endpoint is the explicit fallback if this path stops working, never an automatic fallback. No operator, no second state-carrying cluster component. State is Pulumi Cloud Individual; CI authenticates with a masked, protected personal `PULUMI_ACCESS_TOKEN` because OIDC and organization tokens require the paid Team plan. The cluster's API server is reachable only via Tailscale from outside; this kills any cloud-executed deploy (Pulumi Cloud Deployments) — a documented constraint, not a defect.

**Stack boundary:** the laptop/admin-run `bootstrap` stack declares namespaces, the GitLab runner, the elevated ESO install vehicle, and a dedicated CI ServiceAccount with namespace-scoped Role/RoleBinding (Role, never ClusterRole); it exports a kubeconfig (SA token + CA, `pulumi.Output.secret`) for the CI variable. The CI-run `dev` stack owns the project's namespaced application infrastructure only. The CI deploy identity's blast radius is exactly one namespace.

### Everything-installed-is-declared

Anything on the cluster — operators, controllers, raw manifests, Helm charts — is deployed by this Pulumi program and its chart/manifest files live under `infra/`. Nothing installs out-of-band. If it's on the cluster and not in the program, that's drift: `pulumi refresh`, adopt or remove.

### Helm-rule adaptations for Pulumi

Every Helm rule below applies to Pulumi-managed releases. Adaptations:

- "No verbatim secrets in `values.yaml`" → no plaintext secret bytes in the Pulumi program, in values objects, or in anything that lands in Pulumi state unencrypted. Use Pulumi secrets config or in-cluster generation; the chart/manifest rule is unchanged.
- "Defaults live in `values.yaml`" → defaults live in the chart; the Pulumi program passes intent overrides only, same as a consumer values file.
- "`helm template` before review" → `pulumi preview` and read the diff before review.
- Version pinning discipline carries over verbatim: no chart-from-`main`, pinned versions, reproducible dependency resolution.

### Commands

- `pnpm --dir infra/pulumi exec pulumi preview --stack <stack>` — read the diff before review; run only on the maintainer's explicit consent or request
- `pnpm --dir infra/pulumi exec pulumi up --stack <stack> --yes` — apply (CI adds `--yes`); run only on the maintainer's explicit consent or request
- `pnpm --dir infra/pulumi exec pulumi refresh --stack <stack>` — sync state after out-of-band changes; run only on the maintainer's explicit consent or request
- `pnpm --dir infra/pulumi exec pulumi stack output --show-secrets <name>` — read a secret output (never into logs)

Non-destructive validation that does not invoke Pulumi state operations — for
example TypeScript compilation, YAML parsing, manifest-shape checks, and dependency
inspection — may run as part of normal implementation without separate
maintainer approval.

Findings on Pulumi behavior live in `docs/references/pulumi.md` (verified against pulumi.com docs); consult it before re-researching.

## Core principles

The list below is short on purpose. Each rule earns its place by being the thing you would otherwise get wrong twice.

1. **Secrets are never verbatim in `values.yaml`.** See "Secrets" below. This rule is the strongest preference in this skill and overrides any "convenience" argument about declarative values.
2. **One resource per template file, named after the resource.** `templates/deployment.yaml`, `templates/service.yaml`, `templates/secret.yaml`, `templates/configmap.yaml`. Do not stack multiple resources in one file.
3. **Stable values schema; field names never renamed without a deprecated alias.** A breaking rename in `values.yaml` is a breaking change to every consumer of the chart, including external value files. The schema is part of the chart's public API.
4. **Helpers and named templates belong in `_helpers.tpl`; templates reuse them by name.** Inline logic in template files is a smell; if the same snippet appears twice, it belongs in `_helpers.tpl`.
5. **Defaults live in `values.yaml`; overrides live in the consumer's values file.** A chart's `values.yaml` is the documented default surface. New keys ship there first; the consumer overwrites only with intent.
6. **Templates are idempotent under repeated `helm upgrade`.** Re-running `helm upgrade` with the same values must produce no diff beyond what the user changed. This is what makes the secrets rule below actually work.
7. **`helm lint`, `helm template`, `helm-unittest` run before every review.** Untested templates do not land. Lint passes locally first, then in CI.

## Helm deployment execution

Once a Helm install or upgrade has been authorized, run it without a separate
container-registry image-existence check. The deployment is the authoritative
integration check: a missing or inaccessible image appears directly in workload
rollout state (`ErrImagePull` / `ImagePullBackOff`) and is diagnosed there.
Preflighting the same image through local Docker, registry APIs, or manifest
inspection is redundant and can be misleading when local registry credentials
differ from the cluster's image pull credentials.

## Constants, Not Repeated Literals

Applies to the whole area — Pulumi program and charts alike.

- **Workload names, ports, volume names, volume sizes are declared once and referenced everywhere.** The app name (`"keycloak"`), container/service ports, the volume-mount name, and the claim size become module-level constants at the top of the owning Pulumi module — or `_helpers.tpl` named templates in charts. Selectors, env vars, probes, service ports, ingress backends, volume mounts, and claim templates all read the constant; a rename or port change is one edit, not a sweep. The same string or integer appearing verbatim on two lines is the anti-pattern.
- **Ingress hostnames compose from one stack-level tailnet suffix.** Stack config carries the tailnet suffix once (`tailnet_suffix`); each ingress declares its short hostname as a program-level constant in the module that owns the ingress, and the full URL is `f"{host}.{suffix}"` where a fully-qualified name is needed. A complete tailnet hostname is never hardcoded per ingress or per stack.

## Secrets

The single strongest preference in this skill.

### The rule

A secret value that is meaningful to the runtime — a password, an API token, a TLS private key, a database credential — must **not** appear verbatim in `values.yaml`, in any overlay, or in any committed file. The expected shape is:

1. **Dedicated `templates/secret.yaml`.** A separate manifest file that owns the `Secret` resource. The secret is not a side-effect of another template; it is its own resource with its own file.
2. **Generated randomly inside Helm.** The secret value is computed at chart install time using a Helm idiom that produces randomness server-side (`randAlphaNum`, `lookup`, or a controller that generates it; pick the idiom that the chart's target Helm version supports). The secret is created with a generated value on first apply.
3. **Reconciliation must not regenerate the secret on `helm upgrade`.** Once the secret exists in the cluster, subsequent `helm upgrade` runs — for this chart or for any chart that owns the same `Secret` resource — leave the existing value in place. The keep-on-upgrade behavior is what makes a randomly-generated credential stable across upgrades. Concretely: the secret backend uses a `randomGenerator` (or, in older charts, a `reusable` random source / annotated pre-install+pre-upgrade hook) and the resource is declared in a way that the upgrade path observes as preserved.

The shape that violates this rule is "password: changeme" in `values.yaml`, including any wrapper that pretends to be dynamic (Helm-`default` functions, env-var interpolation at chart install time, etc.). The shape that satisfies it is "no password key in `values.yaml` at all; the chart owns the lifecycle of the password end to end."

### Why this rule is strong

A verbatim password in `values.yaml` is a baked-in credential. It is committed, it rotates by code change, it shows up in every diff and every chart release artifact, it leaks through `helm get values`, and it forces a manual rotation every time the cluster is recreated. A randomly-generated secret that survives upgrades is the opposite: zero committed bytes, rotation is a controlled operation that does not touch the chart source.

### Worked shape (PostgreSQL password)

The minimum viable chart for a single password, in shape only (template paths and chart structure are the rule; the exact generator idiom depends on the chart's `apiVersion` and the Helm version):

```
charts/postgres/
  Chart.yaml
  values.yaml          # no password, no auth keys, no connection secrets
  templates/
    secret.yaml        # the only place the password exists in chart form
    deployment.yaml
    service.yaml
    pvc.yaml
```

`templates/secret.yaml` is the dedicated manifest. The password value is generated on install (`randAlphaNum` 24 in `v2/v3` charts, or an equivalent in older charts; the generator must produce server-side randomness, not a literal). The `Secret` is owned by the chart; on `helm upgrade` the reconciliation observes the existing value and leaves it in place — it does **not** regenerate, it does **not** rotate, it does not produce a diff. To rotate, the maintainer operates on the cluster directly, outside the chart's normal upgrade flow; the chart does not bake that into the upgrade lifecycle.

### What this rule is not

- It is not "no committed secrets ever." External secret operators (External Secrets Operator, HashiCorp Vault, Sealed Secrets, SOPS-encrypted values) are valid when the project's `AGENTS.md` calls for them. The rule is "the chart itself does not write the secret verbatim into `values.yaml`."
- It is not a license to ignore the secrets the consumer brings. A consumer may provide their own secret reference (an existing `Secret` name, a Vault path) — that is a values key, not a values *value*. The rule applies to the secret *data*, not to the secret *reference*.
- It is not about Helm-specific secret backends only. When `helm-secrets` / SOPS / `vals` are in use, the on-disk shape is the same: no plaintext secret bytes in the chart source.

## Values files

- **`values.yaml` is the documented default.** Every key has a comment. Every key that ships without a default has a `required` comment and a schema entry in `values.schema.json`.
- **The schema is enforced.** `values.schema.json` is mandatory for any chart that ships. The schema rejects unknown keys at install time rather than letting them silently flow through to templates.
- **No surprises in `values.yaml`.** Do not hide behavior behind `default` functions that produce non-trivial values (`{{ randAlphaNum 24 | quote }}`, `{{ .Release.Time }}`, `{{ env "FOO" | default "..." }}`). Defaults are documented constants, not computed values. Computed values belong in templates.
- **Booleans are booleans, not strings.** `replicaCount: 3`, `enabled: true`, `replicas.enabled: false`. The YAML types are part of the schema.

## Templates

- **`_helpers.tpl` is the only place reusable snippets live.** Template includes (`{{ include "chart.name" . }}`) reference `define`d blocks in `_helpers.tpl`. If a snippet appears in two template files, it is wrong in both — extract.
- **Labels follow `{name, instance, version, component, part-of, managed-by}`.** Use the standard Kubernetes recommended labels (`app.kubernetes.io/name`, `app.kubernetes.io/instance`, `app.kubernetes.io/version`, `app.kubernetes.io/component`, `app.kubernetes.io/part-of`, `app.kubernetes.io/managed-by`). The chart's `_helpers.tpl` defines helpers like `chart.labels` and the templates call them; do not inline labels per file.
- **Resource names use `{{ include "chart.fullname" . }}`.** Do not hard-code names in templates. The fullname helper centralizes the chart-name-vs-release-name collision rule.
- **Chart and workload names are bare, no project prefix.** Workloads live in the project namespace (`example`), so organization comes from the namespace and taxonomy from the repository layout — prefixing every chart with the project name (`example-nats`) repeats what the namespace already says. Name the chart and its resources after the component itself (`nats`, `sip-event-ingress`). Charts that already carry a prefix (`example-asterisk`, `example-gitlab-runner`) are preserved as-is; do not rename an existing chart solely to satisfy this rule.
- **Quoting is consistent.** All string values are quoted with `| quote` at the template boundary. Do not mix quoted and unquoted strings across the same chart.
- **`nindent` over manual indentation.** `| nindent 8` and `| nindent 4` keep YAML indentation correct when the depth is uncertain. Hand-tuned indentation is a source of churn.

## Storage

- **Longhorn is the default StorageClass on every cluster.** PVCs that do not name a `storageClassName` land on Longhorn; do not introduce other storage classes without the maintainer's green light.
- **RWX for anything that might ever scale.** Any workload that might run more than one replica — even if it runs one today — uses a `ReadWriteMany` PVC. Longhorn serves RWX natively; a RWO volume is a guaranteed migration later. Single-replica-only workloads may use RWO when the maintainer accepts that ceiling explicitly.

## Networking

- **Every cluster runs the Tailscale operator.** Cluster access and cross-cluster traffic ride the Tailscale mesh; do not assume a cloud load balancer, public ingress, or public node IPs in charts or Pulumi programs.
- **Exposure follows the Tailscale operator's model** — operator-managed LoadBalancers, `tailscale.com/expose` service annotations, or cluster resources. No public endpoints by default; exposing anything publicly is a maintainer decision, never a chart default.

## Dependencies and versioning

- **Dependencies pinned by version range; `helm dependency update` is reproducible.** `Chart.yaml` `dependencies[*].version` uses a caret or tilde range the chart's `AGENTS.md` documents. CI runs `helm dependency update` with `--verify` and rebuilds `Chart.lock` from a clean tree.
- **Chart `version` and `appVersion` are semver and git-aligned.** Bumping the chart version is a deliberate operation. A change to `appVersion` that does not change the chart version is allowed; a change to the chart's behavior that does not bump `version` is not.
- **No sub-charts that the chart author does not maintain.** Vendor them under `charts/` or pin to a registry version; do not pull from `main`.

## Testing

- **`helm lint` is the floor.** It runs against the chart root and against every rendered output. Lint failures are errors, not warnings.
- **`helm template` is the smoke test.** Render the chart with `--values test/values.yaml` and diff against committed fixtures under `test/expected/` when the project uses golden-file tests; otherwise diff against `kubectl diff --dry-run=server` output.
- **`helm-unittest` is the unit-test layer.** One suite per template file, named after the file: `templates/deployment_test.yaml` for `templates/deployment.yaml`. Suites assert on rendered YAML, not on Go-template internals.
- **`ct lint` and `ct install` are the integration-test layer** when the chart lives in a chart-testing setup. They run against `kind` / `minikube` and verify end-to-end apply. They are not a substitute for `helm-unittest`; they are a different layer.

## What this skill does not do

- It does not define the project's deployment topology beyond the storage and networking defaults stated above. The namespaces, the ingress strategy, the service mesh — all of that lives in the project's `AGENTS.md` / `CLAUDE.md` and in the values files per environment. This skill states the chart's shape; the project states the deployment shape.
- It does not pick between secret backends. External Secrets Operator, Vault, Sealed Secrets, SOPS — the project's `AGENTS.md` names the choice. This skill rules out the "verbatim in values" anti-pattern and leaves the rest to the project.
- It does not approve architectural changes to the chart. New dependencies, a new Service type, a new storage class — those are architectural and belong to the maintainer. The agent proposes; the maintainer decides. See `maintainer-interaction`.
- It does not scaffold CI. CI configuration is project work, not chart work. Charts ship with `helm lint` and tests; the CI that runs them lives with the project.
- It does not write or sanction prose that goes stale on the next commit. The test: read the line out of context, six months from now, with no other commits to compare against. If it would not still be true, do not write it.
