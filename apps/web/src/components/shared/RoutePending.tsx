import { Center, Spinner, Stack, Text } from "@chakra-ui/react";
import { Trans } from "@lingui/react/macro";

export function RoutePending() {
  return (
    <Center minH="100dvh" p="app.cardInsetCompact" role="status">
      <Stack align="center" gap="app.itemGap">
        <Spinner color="app.accent" size="lg" />
        <Text color="app.muted">
          <Trans>Opening your workspace…</Trans>
        </Text>
      </Stack>
    </Center>
  );
}
