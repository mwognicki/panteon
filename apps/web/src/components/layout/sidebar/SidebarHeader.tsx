import { Flex } from "@chakra-ui/react";
import { useLingui } from "@lingui/react/macro";
import { Brand } from "@panteon/web/components/shared/Brand";
import { LuPanelLeftClose } from "react-icons/lu";

import { SidebarControl } from "./SidebarControl";

interface ISidebarHeaderProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export function SidebarHeader({ isCollapsed, onToggle }: Readonly<ISidebarHeaderProps>) {
  const { t } = useLingui();
  const label = isCollapsed ? t`Expand sidebar` : t`Collapse sidebar`;

  return (
    <Flex align="center" justify={isCollapsed ? "center" : "space-between"} gap="app.headingGap">
      {!isCollapsed && <Brand iconSlotSize="app.sidebarIconSlot" />}
      <SidebarControl size="sm" label={label} aria-expanded={!isCollapsed} onClick={onToggle}>
        {isCollapsed ? <Brand compact iconSlotSize="app.sidebarIconSlot" /> : <LuPanelLeftClose />}
      </SidebarControl>
    </Flex>
  );
}
