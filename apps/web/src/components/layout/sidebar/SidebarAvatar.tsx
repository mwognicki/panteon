import { Avatar } from "@chakra-ui/react";
import { useGravatar } from "@panteon/web/hooks/shared/use-gravatar";

interface ISidebarAvatarProps {
  name?: string;
  email?: string;
}

export function SidebarAvatar({ name, email }: Readonly<ISidebarAvatarProps>) {
  const image = useGravatar(email);
  return (
    <Avatar.Root colorPalette="brand" size="sm">
      <Avatar.Fallback name={name} />
      <Avatar.Image src={image} alt={name ?? email ?? ""} referrerPolicy="no-referrer" />
    </Avatar.Root>
  );
}
