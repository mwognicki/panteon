import { GuestLayout } from "@panteon/web/components/layout/GuestLayout";
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_guest")({
  beforeLoad: ({ context }) => {
    if (context.session.isAuthenticated) throw redirect({ to: "/account", replace: true });
  },
  component: GuestLayout,
});
