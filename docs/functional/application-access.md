# Application access

## Gateway

The gateway provides the hosted entry point to the agent application and its connected capabilities. The maintainer's deployment runs privately through Tailscale, with access to VPN-only services.

## Hybrid client

The primary client is a hybrid application targeting iPhone. Its design should allow Android builds and a desktop application packaged with Electron without rebuilding the product experience separately for each platform. iPhone is the initial target; Android and desktop delivery are portability goals rather than an initial release commitment.

Technical choices for the hybrid client are maintained in the [application stack](../technical/application-stack.md).

## Deployment flexibility

Panteon is a personal project published as open source for others to use. Different deployment options are a product goal; supported modes and their requirements are deferred for later specification. The maintainer's Kubernetes and Tailscale environment provides the initial deployment context.
