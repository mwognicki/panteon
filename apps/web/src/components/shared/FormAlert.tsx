import { Alert } from "@chakra-ui/react";
import type { ReactNode } from "react";

interface IFormAlertProps extends Alert.RootProps {
  actions?: ReactNode;
}

export function FormAlert({
  children,
  actions,
  status = "error",
  role = "alert",
  borderRadius = "lg",
  ...props
}: Readonly<IFormAlertProps>) {
  return (
    <Alert.Root {...props} status={status} role={role} borderRadius={borderRadius}>
      <Alert.Indicator />
      <Alert.Content>{children}</Alert.Content>
      {actions}
    </Alert.Root>
  );
}
