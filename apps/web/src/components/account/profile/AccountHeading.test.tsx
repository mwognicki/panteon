import { ChakraProvider } from "@chakra-ui/react";
import { setupI18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { messages } from "@panteon/web/locales/en/messages.po";
import { system } from "@panteon/web/theme";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AccountHeading } from "./AccountHeading";

afterEach(cleanup);

describe("AccountHeading", () => {
  it("keeps the session on cancel and signs out only after explicit confirmation", async () => {
    const onSignOut = vi.fn();
    const i18n = setupI18n({ locale: "en", messages: { en: messages } });
    render(
      <I18nProvider i18n={i18n}>
        <ChakraProvider value={system}>
          <AccountHeading
            profile={{
              country: "US",
              language: { app: "en", browser: null, preferred: null },
              id: "profile-1",
              email: "person@example.com",
              firstname: null,
              lastname: null,
              createdAt: "2026-12-01T00:00:00Z",
              updatedAt: "2026-12-01T00:00:00Z",
              isPrimary: true,
              timezone: null,
              signalAppIdentifier: null,
            }}
            onSignOut={onSignOut}
            isSigningOut={false}
          />
        </ChakraProvider>
      </I18nProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    let dialog = await screen.findByRole("alertdialog");
    expect(onSignOut).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(onSignOut).not.toHaveBeenCalled();

    fireEvent.click(await screen.findByRole("button", { name: "Sign out" }));
    dialog = await screen.findByRole("alertdialog");
    fireEvent.click(within(dialog).getByRole("button", { name: /^Sign out/ }));
    expect(onSignOut).toHaveBeenCalledOnce();
  });
});
