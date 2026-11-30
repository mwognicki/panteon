# Efficiency and security

## Token and cost optimization

Panteon should reduce unnecessary token consumption, repeated processing, and inference costs while preserving useful agent behavior. Optimization is an application capability to consider across conversations, context use, memory, and tool interactions.

Specific optimization techniques and their trade-offs require further specification.

## Security guardrails

The application should support security guardrails around agent interactions and connected capabilities. The required protections and their configuration will be defined as the relevant workflows are specified.

## Personal information

When personal information handling is introduced, initial processing should happen locally, within the user's deployment, before information is sent to an external inference provider.

A configurable, composable pipeline for PII pseudonymization is a candidate approach. It could let the user combine processing steps to control how personal information is represented before external processing. This example does not select a pipeline implementation or establish a complete PII policy.

The data categories, processing rules, exceptions, and any restoration of pseudonymized values require further decisions.
