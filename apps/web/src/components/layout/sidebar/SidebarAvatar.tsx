import { Avatar } from "@chakra-ui/react";
import type { ISidebarAvatarProps } from "@panteon/web/types/sidebar";

export function SidebarAvatar({ name }: Readonly<ISidebarAvatarProps>) {
  return (
    <Avatar.Root colorPalette="purple" size="sm">
      <Avatar.Fallback name={name} />
    </Avatar.Root>
  );
}
