import { Container } from "@chakra-ui/react";
import { createRootRoute, Outlet } from "@tanstack/react-router";

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  return (
    <Container py={10}>
      <Outlet />
    </Container>
  );
}
