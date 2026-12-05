import type { IconButtonProps } from "@chakra-ui/react";
import { IconButton } from "@chakra-ui/react";

interface ISidebarControlProps extends IconButtonProps {
  label: string;
}

export function SidebarControl({ label, ...props }: Readonly<ISidebarControlProps>) {
  return (
    <IconButton
      type="button"
      variant="plain"
      borderWidth="0"
      boxSize="app.sidebarIconSlot"
      p="0"
      colorPalette="gray"
      color="app.sidebar.control"
      _hover={{ color: "app.sidebar.muted" }}
      aria-label={label}
      title={label}
      {...props}
    />
  );
}
