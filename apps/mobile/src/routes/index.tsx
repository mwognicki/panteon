import { Heading, Text } from "@chakra-ui/react";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: IndexPage,
});

function IndexPage() {
  return (
    <>
      <Heading as="h1" size="2xl" mb={4}>
        Panteon
      </Heading>
      <Text fontSize="lg" color="fg.muted">
        Agentic AI application
      </Text>
    </>
  );
}
