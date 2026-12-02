import { Container, Heading, Text } from "@chakra-ui/react";
import { Trans } from "@lingui/react/macro";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: IndexPage,
});

function IndexPage() {
  return (
    <Container py={10}>
      <Heading as="h1" size="2xl" mb={4}>
        Panteon
      </Heading>
      <Text fontSize="lg" color="fg.muted">
        <Trans comment="Application tagline on the home screen.">Agentic AI application</Trans>
      </Text>
    </Container>
  );
}
