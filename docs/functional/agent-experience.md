# Agent experience

## Conversations

The user works with an AI agent through chat conversations. Conversation history lets the user revisit previous exchanges and continue earlier conversations.

## Tools and MCP

The agent can use a configurable set of tools relevant to the user's work. MCP support includes an internal MCP integration through which tools can be plugged in or removed. Some connected services are available only within the private VPN.

### MCP management

The application must provide comprehensive management of MCP integrations as a first-class user capability. Users need to manage connected MCP services and control which of their tools are available to agents, beyond simply plugging individual tools in or out.

The specific tool catalog, connection configuration, lifecycle controls, access settings, and management workflows require further specification.

## Configuration

The user can configure inference providers and system prompts to tailor the agent's behavior. Provider-specific settings and the scope of prompt configuration require further specification.

### Model configurations and task selection

The user can define multiple model configurations with their own model names, rather than being restricted to an application-defined catalog. These configurations associate the chosen model with a configured inference provider.

For each task, the user can select a model from their configured options. This applies to coding, support, personal assistance, and other agent tasks, allowing different work to use different models.

## Memory

The agent supports persistent memory backed by vector database retrieval, so relevant information can inform later interactions. Memory is a distinct capability from conversation history. What is remembered, how it is retrieved, and how the user manages it require further specification.

## Additional communication channels

The user can interact with the agent through communication channels beyond the application, such as Telegram. The channel list, account connection flows, and relationship between channel conversations and application history require further specification.

[Gateway notifications](gateway-notifications.md) specifies the foundational
outbound Signal transport and its independent sending preference.

## Plugins

The user can extend Panteon by writing plugins when additional functionality is needed. Plugin support provides room for future capabilities without specifying a fixed catalog. The implementation model will be decided later.
