import { useState } from "react";

export function useAccountHeading(onSignOut: () => void, isSigningOut: boolean) {
  const [isConfirmationOpen, setConfirmationOpen] = useState(false);

  function requestSignOut() {
    setConfirmationOpen(true);
  }

  function cancelSignOut() {
    setConfirmationOpen(false);
  }

  function confirmSignOut() {
    if (isSigningOut) return;
    setConfirmationOpen(false);
    onSignOut();
  }

  return { isConfirmationOpen, requestSignOut, cancelSignOut, confirmSignOut };
}
