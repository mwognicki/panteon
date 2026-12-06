# Functional specification entry point

## Purpose and actor

Panteon supports its maintainer's personal and professional work through AI agents. The primary user interacts with agents from an iPhone and gives them tasks using services available in a private environment.

## Core capabilities

- A gateway provides access to the agent application.
- Agents carry out work using connected tools and MCP services.
- An iPhone application provides the mobile interaction surface.
- Private connectivity includes services accessible only through the Tailscale VPN.

## Specifications

| Specification | Scope |
|---|---|
| [Efficiency and security](efficiency-and-security.md) | Token and cost optimization, security guardrails, and local-first personal information handling |
| [Calendar reminders](calendar-reminders.md) | Scheduled reminders and their delivery |
| [Agent experience](agent-experience.md) | Chat, history, plugins, tools and MCP, provider and prompt configuration, memory, and additional communication channels |
| [Application access](application-access.md) | Gateway, hybrid iPhone client, Android and desktop portability, and deployment flexibility |
| [Gateway notifications](gateway-notifications.md) | Dedicated outbound Signal sender, gateway-wide opt-in/out, and client observations |

The experience is deliberately scoped to the maintainer's needs. Additional user flows and capabilities require explicit product decisions.

## Vocabulary

| Term | Meaning |
|---|---|
| Gateway | Hosted entry point to the agent application |
| Agent workload | Execution environment in which an agent performs work |
| Mobile application | The user's iPhone interface to Panteon |
| MCP service | A connected service exposing capabilities to agents through MCP |

Add links here when focused functional specifications are written. Keep technical contracts in the [technical specifications](../technical/README.md), decision rationale in ADRs, and deployment procedures in the [documentation application](../../apps/docs/content/intro.mdx).
