import { Dialog, Portal, Spinner } from "@chakra-ui/react";
import { Trans } from "@lingui/react/macro";

export function LocalizationSavingDialog({ isOpen }: Readonly<{ isOpen: boolean }>) {
  return (
    <Dialog.Root
      open={isOpen}
      placement="center"
      size="xs"
      closeOnInteractOutside={false}
      closeOnEscape={false}
    >
      <Portal>
        <Dialog.Backdrop bg="app.overlay" />
        <Dialog.Positioner>
          <Dialog.Content
            bg="transparent"
            borderWidth="0"
            boxShadow="none"
            w="auto"
            p="0"
            aria-busy="true"
          >
            <Dialog.Title srOnly>
              <Trans>Saving localization settings…</Trans>
            </Dialog.Title>
            <Spinner size="xl" color="app.accent" />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
