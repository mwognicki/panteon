import { Box, Container, Flex } from "@chakra-ui/react";
import { Trans } from "@lingui/react/macro";
import { AppSidebar } from "@panteon/web/components/layout/sidebar/AppSidebar";
import { FormAlert } from "@panteon/web/components/shared/FormAlert";
import { useLogout } from "@panteon/web/hooks/authentication/use-authentication";
import { useCurrentUser } from "@panteon/web/hooks/authentication/use-current-user";
import { useReportBrowserLanguage } from "@panteon/web/hooks/localization/use-report-browser-language";
import { rememberAuthentication } from "@panteon/web/lib/browser-login-history";
import { Outlet } from "@tanstack/react-router";
import { useEffect } from "react";

export function AppLayout() {
  const logout = useLogout();
  const user = useCurrentUser();
  useReportBrowserLanguage(user.data?.me, user.dataUpdatedAt, logout.isPending);

  useEffect(() => {
    rememberAuthentication();
  }, []);

  function signOut() {
    logout.mutate();
  }

  return (
    <Flex minH="100dvh" direction="row" align="stretch">
      <AppSidebar isSigningOut={logout.isPending} onSignOut={signOut} user={user.data?.me} />
      <Box flex="1" minW="0">
        <Container
          as="main"
          maxW="4xl"
          py={{ base: "app.pageContent", md: "app.pageContentWide" }}
          px={{ base: "app.pageInline", md: "app.pageInlineWide" }}
        >
          {logout.isError && (
            <FormAlert mb="app.cardInsetCompact">
              <Trans>We couldn’t sign you out. Please try again.</Trans>
            </FormAlert>
          )}
          <Outlet />
        </Container>
      </Box>
    </Flex>
  );
}
