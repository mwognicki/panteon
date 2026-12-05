import { createToaster, Icon, Portal, Toast, Toaster } from "@chakra-ui/react";
import { useLingui } from "@lingui/react/macro";
import { ToasterContext } from "@panteon/web/lib/toaster-context";
import type { PropsWithChildren } from "react";
import { useState } from "react";
import { LuCircleCheck, LuX } from "react-icons/lu";

export function ToastProvider({ children }: Readonly<PropsWithChildren>) {
  const { t } = useLingui();
  const [toaster] = useState(() =>
    createToaster({
      placement: "bottom-end",
      duration: 5000,
      pauseOnPageIdle: false,
    }),
  );

  return (
    <ToasterContext.Provider value={toaster}>
      {children}
      <Portal>
        <Toaster toaster={toaster}>
          {(toast) => (
            <Toast.Root width="sm" maxW="calc(100vw - 2rem)" borderRadius="xl">
              <Icon as={LuCircleCheck} boxSize="5" flexShrink="0" />
              <Toast.Title flex="1" fontWeight="normal">
                {toast.title}
              </Toast.Title>
              <Toast.CloseTrigger
                position="static"
                alignSelf="center"
                flexShrink="0"
                aria-label={t`Dismiss notification`}
              >
                <LuX />
              </Toast.CloseTrigger>
            </Toast.Root>
          )}
        </Toaster>
      </Portal>
    </ToasterContext.Provider>
  );
}
