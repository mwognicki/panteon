import { Alert, Box, Button, Container, Flex, HStack, Link, Text } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { Brand } from "@panteon/web/components/shared/Brand";
import { useLogout } from "@panteon/web/hooks/use-authentication";
import { rememberAuthentication } from "@panteon/web/lib/browser-login-history";
import { Link as RouterLink, Outlet } from "@tanstack/react-router";
import { useEffect } from "react";
import { LuLogOut, LuUserRound } from "react-icons/lu";

export function AppLayout() {
  const { t } = useLingui();
  const logout = useLogout();

  useEffect(() => {
    rememberAuthentication();
  }, []);

  function signOut() {
    logout.mutate();
  }

  return (
    <Box minH="100dvh">
      <Box as="header" bg="app.surface" borderBottomWidth="1px" borderColor="app.border">
        <Container maxW="6xl" py="app.controlGap">
          <Flex align="center" justify="space-between" gap="app.itemGap" wrap="wrap">
            <Brand />
            <HStack gap={{ base: "app.headingGap", md: "app.controlGap" }}>
              <Link asChild variant="plain" color="app.accent" fontWeight="medium" fontSize="sm">
                <RouterLink to="/account">
                  <LuUserRound />
                  <Trans>Account</Trans>
                </RouterLink>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={signOut}
                loading={logout.isPending}
                loadingText={t`Signing out…`}
              >
                <LuLogOut />
                <Trans>Sign out</Trans>
              </Button>
            </HStack>
          </Flex>
        </Container>
      </Box>
      <Container as="main" maxW="4xl" py={{ base: "app.pageContent", md: "app.pageContentWide" }}>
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
      <Text
        as="footer"
        color="app.muted"
        fontSize="sm"
        textAlign="center"
        py="app.cardInsetCompact"
      >
        Panteon
      </Text>
    </Box>
  );
}
