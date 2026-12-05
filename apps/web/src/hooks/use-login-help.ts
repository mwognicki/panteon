import { hasAuthenticatedBefore } from "@panteon/web/lib/browser-login-history";
import { useEffect, useState } from "react";

export function useLoginHelp(): boolean {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    function updateVisibility() {
      setIsVisible(!hasAuthenticatedBefore());
    }
    updateVisibility();
    window.addEventListener("storage", updateVisibility);
    return () => window.removeEventListener("storage", updateVisibility);
  }, []);

  return isVisible;
}
