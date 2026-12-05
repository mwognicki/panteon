import { AppDocument } from "@panteon/web/components/layout/AppDocument";
import { RouteFailure } from "@panteon/web/components/shared/RouteFailure";
import { RoutePending } from "@panteon/web/components/shared/RoutePending";
import { loadAuthentication } from "@panteon/web/lib/load-authentication";
import type { IRouterContext } from "@panteon/web/types/router";
import { QueryClientProvider } from "@tanstack/react-query";
import { createRootRouteWithContext, Outlet, useRouter } from "@tanstack/react-router";
import type { ReactNode } from "react";

export const Route = createRootRouteWithContext<IRouterContext>()({
  beforeLoad: ({ context }) => loadAuthentication(context.queryClient),
  head: () => ({
    meta: [
      { charSet: "UTF-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      { title: "Panteon" },
    ],
    links: [
      { rel: "icon", type: "image/png", href: "/panteon-logo.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;700&display=swap",
      },
    ],
  }),
  component: Outlet,
  shellComponent: RootDocument,
  pendingComponent: RoutePending,
  errorComponent: RouteFailure,
});

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  const { queryClient } = useRouter().options.context;
  return (
    <QueryClientProvider client={queryClient}>
      <AppDocument>{children}</AppDocument>
    </QueryClientProvider>
  );
}
