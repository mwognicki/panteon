---
created: 2026-11-30
status: active
tags:
  - agents
  - kubernetes
  - tailscale
  - mobile
supersedes: []
related: []
---

# Product and hosting boundaries

Approval: maintainer-directed on 2026-11-30.

## Context

Panteon provides a personal agentic application for personal and professional support, tailored to its maintainer's needs and private services.

## Decision

Host the gateway on Kubernetes and execute agent work inside Kubernetes workloads. Provide an iPhone application as a central interaction surface. Operate behind Tailscale, including access to MCP services available only within the VPN.

## Consequences

Gateway, workload execution, and mobile interaction must respect the private connectivity boundary. Concrete protocols, execution lifecycle, persistence, and mobile framework require further decisions.
