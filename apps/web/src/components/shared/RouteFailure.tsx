import { Button, Heading, Stack, Text } from "@chakra-ui/react";
import { Trans } from "@lingui/react/macro";
import { GuestLayout } from "@panteon/web/components/layout/GuestLayout";
import { useRouter } from "@tanstack/react-router";
import { LuRefreshCw } from "react-icons/lu";

export function RouteFailure() {
  const router = useRouter();

  function retry() {
    void router.invalidate();
  }

  return (
    <GuestLayout transparent>
      <Stack align="center" textAlign="center" gap="app.contentGap">
        <Stack gap="app.headingGap">
          <Heading as="h1" size="xl">
            <Trans>Oops! The workspace is gone.</Trans>
          </Heading>
          <Text color="app.muted">
            <Trans>Check your connection and make sure the Gateway is running.</Trans>
          </Text>
        </Stack>
        <Button colorPalette="purple" variant="outline" onClick={retry}>
          <LuRefreshCw />
          <Trans>Try again</Trans>
        </Button>
      </Stack>
    </GuestLayout>
  );
}
