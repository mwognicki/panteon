import { ChakraProvider } from "@chakra-ui/react";
import { setupI18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import type { AnchorHTMLAttributes } from "react";
import type { ISidebarNavigationProps } from "@panteon/web/components/layout/sidebar/SidebarNavigation";
import { messages } from "@panteon/web/locales/en/messages.po";
import { system } from "@panteon/web/theme";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AppSidebar } from "./AppSidebar";
import { SidebarUserMenu } from "./SidebarUserMenu";

const { viewport, subscribe } = vi.hoisted(() => ({
  viewport: { isNarrow: false },
  subscribe: vi
    .fn<(event: "onResolved", listener: () => void) => () => void>()
    .mockReturnValue(() => {}),
}));

vi.mock("@chakra-ui/react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@chakra-ui/react")>()),
  useBreakpointValue: () => viewport.isNarrow,
}));
vi.mock("@tanstack/react-router", () => ({
  useRouter: () => ({ subscribe }),
  Link: ({ to, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) => (
    <a href={to} {...props} />
  ),
}));

vi.mock("./SidebarNavigation", () => ({
  SidebarNavigation: (props: Readonly<ISidebarNavigationProps>) => (
    <>
      <button onClick={props.onSignOut}>Request sign out</button>
      <button onClick={props.onNavigate}>Navigate to account</button>
      <SidebarUserMenu {...props} />
    </>
  ),
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  viewport.isNarrow = false;
  subscribe.mockClear();
});

function renderSidebar(onSignOut = vi.fn()) {
  const i18n = setupI18n({ locale: "en", messages: { en: messages } });
  return render(
    <I18nProvider i18n={i18n}>
      <ChakraProvider value={system}>
        <AppSidebar onSignOut={onSignOut} isSigningOut={false} />
      </ChakraProvider>
    </I18nProvider>,
  );
}

describe("AppSidebar", () => {
  it("links to account settings and keeps the user-menu sign-out action behind confirmation", async () => {
    const onSignOut = vi.fn();
    renderSidebar(onSignOut);
    fireEvent.click(screen.getByRole("button", { name: "Open user menu" }));
    const menu = await screen.findByRole("menu");
    expect(within(menu).getByText("Account settings").closest("a")?.getAttribute("href")).toBe(
      "/account",
    );
    expect(menu.querySelector('[role="separator"]')).not.toBeNull();
    fireEvent.click(within(menu).getByText("Sign out"));
    expect(await screen.findByRole("alertdialog")).toBeDefined();
    expect(onSignOut).not.toHaveBeenCalled();
  });
  it.each([false, true])(
    "requires confirmation for %s and keeps the session when canceled",
    async (isNarrow) => {
      viewport.isNarrow = isNarrow;
      const onSignOut = vi.fn();
      renderSidebar(onSignOut);

      fireEvent.click(screen.getByRole("button", { name: "Request sign out" }));
      let dialog = await screen.findByRole("alertdialog");
      expect(onSignOut).not.toHaveBeenCalled();

      fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
      expect(onSignOut).not.toHaveBeenCalled();

      fireEvent.click(await screen.findByRole("button", { name: "Request sign out" }));
      dialog = await screen.findByRole("alertdialog");
      fireEvent.click(within(dialog).getByRole("button", { name: /^Sign out/ }));
      expect(onSignOut).toHaveBeenCalledOnce();
    },
  );

  it("starts narrow screens collapsed, preserves expansion for the user menu, and collapses after navigation", async () => {
    viewport.isNarrow = true;
    renderSidebar();
    fireEvent.click(screen.getByRole("button", { name: "Expand sidebar" }));
    fireEvent.click(screen.getByRole("button", { name: "Open user menu" }));
    await screen.findByRole("menu");
    expect(screen.getByRole("button", { name: "Collapse sidebar" })).toBeDefined();
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());

    fireEvent.click(screen.getByRole("button", { name: "Navigate to account" }));
    expect(screen.getByRole("button", { name: "Expand sidebar" })).toBeDefined();
  });

  it("collapses narrow expansion on route resolution while retaining the desktop collapse state", () => {
    viewport.isNarrow = true;
    const view = renderSidebar();
    fireEvent.click(screen.getByRole("button", { name: "Expand sidebar" }));
    act(() => subscribe.mock.calls.at(-1)?.[1]());
    expect(screen.getByRole("button", { name: "Expand sidebar" })).toBeDefined();
    view.unmount();

    viewport.isNarrow = false;
    renderSidebar();
    fireEvent.click(screen.getByRole("button", { name: "Navigate to account" }));
    act(() => subscribe.mock.calls.at(-1)?.[1]());
    expect(screen.getByRole("button", { name: "Collapse sidebar" })).toBeDefined();
  });

  it("collapses the narrow sidebar when the area outside its overlay is clicked", () => {
    viewport.isNarrow = true;
    renderSidebar();
    expect(screen.queryByRole("button", { name: "Collapse sidebar overlay" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Expand sidebar" }));
    fireEvent.click(screen.getByRole("button", { name: "Collapse sidebar overlay" }));
    expect(screen.getByRole("button", { name: "Expand sidebar" })).toBeDefined();
    expect(screen.queryByRole("button", { name: "Collapse sidebar overlay" })).toBeNull();
  });
});
