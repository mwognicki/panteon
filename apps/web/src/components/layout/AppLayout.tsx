import { Alert, Box, Container, Flex } from "@chakra-ui/react";
import { Trans } from "@lingui/react/macro";
import { AppSidebar } from "@panteon/web/components/layout/sidebar/AppSidebar";
import { useLogout } from "@panteon/web/hooks/use-authentication";
import { useCurrentUser } from "@panteon/web/hooks/use-current-user";
import { rememberAuthentication } from "@panteon/web/lib/browser-login-history";
import { Outlet } from "@tanstack/react-router";
import { useEffect } from "react";

export function AppLayout() {
  const logout = useLogout();
  const user = useCurrentUser();

  useEffect(() => {
    rememberAuthentication();
  }, []);

  function signOut() {
    logout.mutate();
  }

  return (
    <Flex minH="100dvh" direction={{ base: "column", md: "row" }} align="stretch">
      <AppSidebar isSigningOut={logout.isPending} onSignOut={signOut} user={user.data?.me} />
      <Box flex="1" minW="0">
        <Container
          as="main"
          maxW="4xl"
          py={{ base: "app.pageContent", md: "app.pageContentWide" }}
          px={{ base: "app.pageInline", md: "app.pageInlineWide" }}
        >
          {logout.isError && (
            <Alert.Root status="error" mb="app.cardInsetCompact" borderRadius="lg">
              <Alert.Indicator />
              <Alert.Content>
                <Trans>We couldn’t sign you out. Please try again.</Trans>
              </Alert.Content>
            </Alert.Root>
          )}
          <Outlet />
        </Container>
      </Box>
    </Flex>
  );
}
