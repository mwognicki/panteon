import { ChakraProvider } from "@chakra-ui/react";
import { setupI18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { RouteFailure } from "@panteon/web/components/shared/RouteFailure";
import { RoutePending } from "@panteon/web/components/shared/RoutePending";
import { ToastProvider } from "@panteon/web/components/shared/ToastProvider";
import { loadAuthentication } from "@panteon/web/lib/load-authentication";
import { messages } from "@panteon/web/locales/en/messages.po";
import { system } from "@panteon/web/theme";
import type { IRouterContext } from "@panteon/web/types/router";
import { QueryClientProvider } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
  useRouter,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useState } from "react";

export const Route = createRootRouteWithContext<IRouterContext>()({
  beforeLoad: ({ context }) => loadAuthentication(context.queryClient),
  head: () => ({
    meta: [
      { charSet: "UTF-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      { title: "Panteon" },
    ],
    links: [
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
  const [i18n] = useState(() => setupI18n({ locale: "en", messages: { en: messages } }));
  const { queryClient } = useRouter().options.context;
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <I18nProvider i18n={i18n}>
          <ChakraProvider value={system}>
            <ToastProvider>
              <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
            </ToastProvider>
          </ChakraProvider>
        </I18nProvider>
        <Scripts />
      </body>
    </html>
  );
}
