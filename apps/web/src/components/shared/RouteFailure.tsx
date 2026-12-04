import { Button, Center, Heading, Stack, Text } from "@chakra-ui/react";
import { Trans } from "@lingui/react/macro";
import { Brand } from "@panteon/web/components/shared/Brand";
import { useRouter } from "@tanstack/react-router";
import { LuRefreshCw } from "react-icons/lu";

export function RouteFailure() {
  const router = useRouter();

  function retry() {
    void router.invalidate();
  }

  return (
    <Center minH="100dvh" p="6">
      <Stack align="center" textAlign="center" maxW="md" gap="5">
        <Brand />
        <Heading size="xl">
          <Trans>We couldn’t open your workspace</Trans>
        </Heading>
        <Text color="app.muted">
          <Trans>Please check your connection and try again.</Trans>
        </Text>
        <Button colorPalette="purple" onClick={retry}>
          <LuRefreshCw />
          <Trans>Try again</Trans>
        </Button>
      </Stack>
    </Center>
  );
}
