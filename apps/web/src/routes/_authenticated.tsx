import { AppLayout } from "@panteon/web/components/layout/AppLayout";
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: ({ context }) => {
    if (!context.session.isAuthenticated) throw redirect({ to: "/login", replace: true });
  },
  component: AppLayout,
});
