import { Avatar } from "@chakra-ui/react";

interface ISidebarAvatarProps {
  name?: string;
}

export function SidebarAvatar({ name }: Readonly<ISidebarAvatarProps>) {
  return (
    <Avatar.Root colorPalette="purple" size="sm">
      <Avatar.Fallback name={name} />
    </Avatar.Root>
  );
}
