import { ToasterContext } from "@panteon/web/lib/toaster-context";
import { useContext } from "react";

export function useToaster() {
  const toaster = useContext(ToasterContext);
  if (!toaster) throw new Error("Toasts require ToastProvider.");
  return toaster;
}
