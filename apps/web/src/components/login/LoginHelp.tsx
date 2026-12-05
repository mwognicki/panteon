import { Code, IconButton, Link, Popover, Portal, Stack, Text } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { LuX } from "react-icons/lu";

interface ILoginHelpProps {
  isBootstrapHelpVisible: boolean;
}

export function LoginHelp({ isBootstrapHelpVisible }: Readonly<ILoginHelpProps>) {
  const { t } = useLingui();

  return (
    <Popover.Root positioning={{ placement: "bottom", fitViewport: true }}>
      <Popover.Trigger asChild>
        <Link as="button" type="button" fontSize="xs" fontWeight="normal">
          <Trans>Reset password</Trans>
        </Link>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content
            bg="app.surface"
            color="app.ink"
            width="lg"
            maxW="calc(100vw - 2rem)"
            maxH="min(34rem, var(--available-height))"
            display="flex"
            flexDirection="column"
            borderWidth="1px"
            borderColor="app.border"
            borderRadius="2xl"
            shadow="surface"
          >
            <Popover.Arrow>
              <Popover.ArrowTip />
            </Popover.Arrow>
            <Popover.Title
              fontWeight="normal"
              p="app.popoverInset"
              pb="app.itemGap"
              pr="app.cardInset"
              flexShrink="0"
            >
              {isBootstrapHelpVisible ? (
                <Trans>Find your sign-in details</Trans>
              ) : (
                <Trans>Recover your password</Trans>
              )}
            </Popover.Title>
            <Popover.Body p="app.popoverInset" pt="0" overflowY="auto" minH="0">
              <Stack gap="app.itemGap" fontSize="sm" color="app.muted">
                {isBootstrapHelpVisible && (
                  <>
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
                    <Text as="h2" fontWeight="bold" color="app.ink">
                      <Trans>Recover your password</Trans>
                    </Text>
                  </>
                )}
                <Text>
                  <Trans>
                    An operator with access to the Gateway container can replace a forgotten
                    password. Open a shell inside that container and run:
                  </Trans>
                </Text>
                <Code display="block" p="app.inlineGap" whiteSpace="pre-wrap" overflowWrap="anywhere">
                  /app/reset-password.sh
                </Code>
                <Text>
                  <Trans>
                    From a Docker host, replace <Code>GATEWAY_CONTAINER</Code> with the Gateway
                    container’s name:
                  </Trans>
                </Text>
                <Code display="block" p="app.inlineGap" whiteSpace="pre-wrap" overflowWrap="anywhere">
                  docker exec GATEWAY_CONTAINER /app/reset-password.sh
                </Code>
                <Text>
                  <Trans>
                    For Kubernetes, replace the namespace and deployment name with your own:
                  </Trans>
                </Text>
                <Code display="block" p="app.inlineGap" whiteSpace="pre-wrap" overflowWrap="anywhere">
                  kubectl exec -n panteon deployment/panteon-gateway -c gateway -- /app/reset-password.sh
                </Code>
                <Text>
                  <Trans>
                    Each run generates a random 24-character password, regardless of the initial
                    password configuration, and prints it to the operator’s terminal after saving
                    it. Store it securely, then sign in with your current email address and the new
                    password. Your account data is preserved.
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
