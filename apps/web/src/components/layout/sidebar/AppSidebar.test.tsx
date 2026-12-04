import { ChakraProvider } from "@chakra-ui/react";
import { setupI18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { messages } from "@panteon/web/locales/en/messages.po";
import { system } from "@panteon/web/theme";
import type { ISidebarDrawerProps, ISidebarNavigationProps } from "@panteon/web/types/sidebar";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AppSidebar } from "./AppSidebar";

vi.mock("./SidebarNavigation", () => ({
  SidebarNavigation: ({ onSignOut }: Readonly<ISidebarNavigationProps>) => (
    <button onClick={onSignOut}>Request desktop sign out</button>
  ),
}));

vi.mock("./SidebarDrawer", () => ({
  SidebarDrawer: ({ onSignOut }: Readonly<ISidebarDrawerProps>) => (
    <button onClick={onSignOut}>Request mobile sign out</button>
  ),
}));

afterEach(cleanup);

describe("AppSidebar", () => {
  it.each(["Request desktop sign out", "Request mobile sign out"])(
    "requires confirmation for %s and keeps the session when canceled",
    async (trigger) => {
      const onSignOut = vi.fn();
      const i18n = setupI18n({ locale: "en", messages: { en: messages } });
      render(
        <I18nProvider i18n={i18n}>
          <ChakraProvider value={system}>
            <AppSidebar onSignOut={onSignOut} isSigningOut={false} />
          </ChakraProvider>
        </I18nProvider>,
      );

      fireEvent.click(screen.getByRole("button", { name: trigger }));
      let dialog = await screen.findByRole("alertdialog");
      expect(onSignOut).not.toHaveBeenCalled();

      fireEvent.click(within(dialog).getByRole("button", { name: /^Cancel/ }));
      expect(onSignOut).not.toHaveBeenCalled();

      fireEvent.click(await screen.findByRole("button", { name: trigger }));
      dialog = await screen.findByRole("alertdialog");
      fireEvent.click(within(dialog).getByRole("button", { name: "Sign out" }));
      expect(onSignOut).toHaveBeenCalledOnce();
    },
  );
});
