import { Button, Dialog, Portal, Text } from "@chakra-ui/react";
import { Trans } from "@lingui/react/macro";
import { useRef } from "react";

interface IEmailChangeDialogProps {
  email?: string;
  isPending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function EmailChangeDialog({
  email,
  isPending,
  onCancel,
  onConfirm,
}: Readonly<IEmailChangeDialogProps>) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  return (
    <Dialog.Root
      role="alertdialog"
      placement="center"
      size="sm"
      open={email !== undefined}
      initialFocusEl={() => cancelRef.current}
      onOpenChange={(details) => {
        if (!details.open && !isPending) onCancel();
      }}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content
            bg="app.surface"
            color="app.ink"
            borderWidth="1px"
            borderColor="app.border"
            borderRadius="2xl"
            shadow="surface"
            w="sm"
            maxW="calc(100vw - 2rem)"
          >
            <Dialog.Header px="app.cardInsetCompact" pt="app.cardInsetCompact" pb="app.headingGap">
              <Dialog.Title fontWeight="bold">
                <Trans>Change email address?</Trans>
              </Dialog.Title>
            </Dialog.Header>
            <Dialog.Body px="app.cardInsetCompact" py="0">
              <Dialog.Description color="app.muted" overflowWrap="anywhere">
                <Trans>
                  Change your email address to{" "}
                  <Text as="span" fontWeight="bold">
                    {email}
                  </Text>
                  ? You’ll be signed out and need to sign in again with the new address.
                </Trans>
              </Dialog.Description>
            </Dialog.Body>
            <Dialog.Footer p="app.cardInsetCompact" gap="app.inlineGap">
              <Button
                ref={cancelRef}
                type="button"
                colorPalette="purple"
                disabled={isPending}
                onClick={onCancel}
              >
                <Trans>Cancel</Trans>
              </Button>
              <Button type="button" variant="outline" disabled={isPending} onClick={onConfirm}>
                <Trans>Change email address</Trans>
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
