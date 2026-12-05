import { Button, Dialog, Portal } from "@chakra-ui/react";
import { Trans } from "@lingui/react/macro";
import { CountdownButton } from "@panteon/web/components/shared/CountdownButton";
import { useRef } from "react";

interface ISidebarSignOutDialogProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function SidebarSignOutDialog({
  isOpen,
  onCancel,
  onConfirm,
}: Readonly<ISidebarSignOutDialogProps>) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  return (
    <Dialog.Root
      role="alertdialog"
      placement="center"
      size="sm"
      open={isOpen}
      initialFocusEl={() => cancelRef.current}
      onOpenChange={(details) => {
        if (!details.open) onCancel();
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
                <Trans>Sign out?</Trans>
              </Dialog.Title>
            </Dialog.Header>
            <Dialog.Body px="app.cardInsetCompact" py="0">
              <Dialog.Description color="app.muted">
                <Trans>Are you sure you want to sign out of your workspace?</Trans>
              </Dialog.Description>
            </Dialog.Body>
            <Dialog.Footer p="app.cardInsetCompact" gap="app.inlineGap">
              <Button ref={cancelRef} type="button" colorPalette="purple" onClick={onCancel}>
                <Trans>Cancel</Trans>
              </Button>
              {isOpen && (
                <CountdownButton
                  seconds={5}
                  variant="outline"
                  onClick={onConfirm}
                  onTimeout={onCancel}
                >
                  <Trans>Sign out</Trans>
                </CountdownButton>
              )}
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
