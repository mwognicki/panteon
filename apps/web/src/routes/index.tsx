import { Container, Heading, Text } from "@chakra-ui/react";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: LandingPage,
});

function LandingPage() {
  return (
    <Container py={10}>
      <Heading as="h1" size="2xl" mb={4}>
        Panteon
      </Heading>
      <Text fontSize="lg" color="fg.muted">
        Agentic AI application
      </Text>
    </Container>
  );
}
