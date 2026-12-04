import { Button, Code, IconButton, Popover, Portal, Stack, Text } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { LuCircleHelp, LuX } from "react-icons/lu";

export function LoginHelp() {
  const { t } = useLingui();

  return (
    <Popover.Root positioning={{ placement: "bottom" }}>
      <Popover.Trigger asChild>
        <Button
          variant="plain"
          size="sm"
          fontSize="xs"
          fontWeight="normal"
          color="app.subtle"
          alignSelf="center"
        >
          <LuCircleHelp />
          <Trans>Where do I find my sign-in details?</Trans>
        </Button>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content
            width="sm"
            maxW="calc(100vw - 2rem)"
            borderRadius="xl"
            borderColor="app.border"
          >
            <Popover.Arrow>
              <Popover.ArrowTip />
            </Popover.Arrow>
            <Popover.Body p="app.popoverInset">
              <Popover.Title fontWeight="semibold" mb="app.itemGap" pr="app.cardInsetCompact">
                <Trans>Find your sign-in details</Trans>
              </Popover.Title>
              <Stack gap="app.itemGap" fontSize="sm" color="app.muted">
                <Text>
                  <Trans>
                    Your initial email is set by <Code>USERS_DEFAULT_EMAIL</Code> in the Gateway
                    configuration. The default is <Code>admin@panteon.local</Code>.
                  </Trans>
                </Text>
                <Text>
                  <Trans>
                    Use the password configured with <Code>USERS_DEFAULT_PASSWORD</Code>. If none
                    was configured, the generated password was printed in the Gateway container’s
                    logs when the primary user was first created.
                  </Trans>
                </Text>
              </Stack>
            </Popover.Body>
            <Popover.CloseTrigger asChild>
              <IconButton
                position="absolute"
                top="app.headingGap"
                right="app.headingGap"
                variant="ghost"
                size="xs"
                aria-label={t`Close sign-in help`}
              >
                <LuX />
              </IconButton>
            </Popover.CloseTrigger>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
}
