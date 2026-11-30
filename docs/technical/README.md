# Technical specification entry point

The gateway is hosted on Kubernetes and agents execute inside Kubernetes workloads. Application access is private through Tailscale, including access to VPN-only MCP services. The mobile interface targets iPhone. These boundaries are recorded in [ADR 0001](../adr/0001-product-and-hosting-boundaries.md).

Product code is primarily TypeScript, with workspace boundaries recorded in [ADR 0002](../adr/0002-workspace-and-documentation-conventions.md). Frameworks, package managers, task runners, storage, and gateway/mobile protocols require separate maintainer decisions.

Add links here when technical contracts are specified. Keep product behavior in the [functional specification](../functional-specification.md), decision rationale in ADRs, and deployment procedures in operations.
