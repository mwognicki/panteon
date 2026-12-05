import { ChakraProvider } from "@chakra-ui/react";
import { setupI18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import type { IEmailFormProps } from "@panteon/web/components/account/email/EmailForm";
import { messages } from "@panteon/web/locales/en/messages.po";
import { system } from "@panteon/web/theme";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EmailForm } from "./EmailForm";

vi.mock("@tanstack/react-router", () => ({ useHydrated: () => true }));

afterEach(cleanup);

describe("EmailForm", () => {
  it("requires email confirmation, preserves the draft on cancel, and retries only logout after saving", async () => {
    const i18n = setupI18n({ locale: "en", messages: { en: messages } });
    const onSubmit = vi.fn<IEmailFormProps["onSubmit"]>().mockResolvedValue(undefined);
    const onSignOut = vi.fn();
    function form(isSaved = false) {
      return (
        <I18nProvider i18n={i18n}>
          <ChakraProvider value={system}>
            <EmailForm
              email="person@example.com"
              onSubmit={onSubmit}
              onSignOut={onSignOut}
              isPending={false}
              isDisabled={false}
              isSaved={isSaved}
              isSigningOut={false}
              signOutError={isSaved ? "Could not finish signing out." : undefined}
            />
          </ChakraProvider>
        </I18nProvider>
      );
    }
    const { rerender } = render(form());
    const email = screen.getByLabelText<HTMLInputElement>(/Email address/);
    const save = screen.getByRole<HTMLButtonElement>("button", { name: "Change email address" });
    expect(save.disabled).toBe(true);

    fireEvent.change(email, { target: { value: "new@example.com" } });
    fireEvent.keyDown(email, { key: "Enter", metaKey: true });
    let dialog = await screen.findByRole("alertdialog");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(within(dialog).getByText("new@example.com")).toBeDefined();
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(email.value).toBe("new@example.com");
    await waitFor(() => expect(email.disabled).toBe(false));
    fireEvent.click(save);
    dialog = await waitFor(() => {
      const openDialog = screen
        .getAllByRole("alertdialog")
        .find((item) => item.dataset.state === "open");
      if (!openDialog) throw new Error("Email confirmation has not opened.");
      return openDialog;
    });
    await waitFor(() =>
      expect(
        within(dialog).getByRole<HTMLButtonElement>("button", { name: "Change email address" })
          .disabled,
      ).toBe(false),
    );
    fireEvent.click(within(dialog).getByRole("button", { name: "Change email address" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ email: "new@example.com" }));

    rerender(form(true));
    expect(email.disabled).toBe(true);
    expect(save.isConnected).toBe(false);
    expect(screen.getByText(/Your email address has been saved/)).toBeDefined();
    fireEvent.click(await screen.findByRole("button", { name: "Finish signing out" }));
    expect(onSignOut).toHaveBeenCalledOnce();
    expect(onSubmit).toHaveBeenCalledOnce();
  });
});
