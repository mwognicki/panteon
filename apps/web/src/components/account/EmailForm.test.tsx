import { ChakraProvider } from "@chakra-ui/react";
import { setupI18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { messages } from "@panteon/web/locales/en/messages.po";
import { system } from "@panteon/web/theme";
import type { IEmailFormProps } from "@panteon/web/types/account";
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
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Change email address" }).disabled,
    ).toBe(true);

    fireEvent.change(email, { target: { value: "new@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Change email address" }));
    let dialog = await screen.findByRole("alertdialog");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(within(dialog).getByText("new@example.com")).toBeDefined();
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(email.value).toBe("new@example.com");
    await waitFor(() => expect(email.disabled).toBe(false));
    fireEvent.click(screen.getByRole("button", { name: "Change email address" }));
    dialog = await screen.findByRole("alertdialog");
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
    expect(screen.queryByRole("button", { name: "Change email address" })).toBeNull();
    expect(screen.getByText(/Your email address has been saved/)).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Finish signing out" }));
    expect(onSignOut).toHaveBeenCalledOnce();
    expect(onSubmit).toHaveBeenCalledOnce();
  });
});
