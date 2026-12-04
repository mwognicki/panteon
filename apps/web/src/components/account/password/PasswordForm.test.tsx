import { ChakraProvider } from "@chakra-ui/react";
import { setupI18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { messages } from "@panteon/web/locales/en/messages.po";
import { system } from "@panteon/web/theme";
import type { IPasswordFormProps } from "@panteon/web/types/account";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PasswordForm } from "./PasswordForm";

vi.mock("@tanstack/react-router", () => ({ useHydrated: () => true }));

afterEach(cleanup);

function renderForm(onSubmit: IPasswordFormProps["onSubmit"]) {
  const i18n = setupI18n({ locale: "en", messages: { en: messages } });
  render(
    <I18nProvider i18n={i18n}>
      <ChakraProvider value={system}>
        <PasswordForm onSubmit={onSubmit} isPending={false} isDisabled={false} />
      </ChakraProvider>
    </I18nProvider>,
  );
  return {
    current: screen.getByLabelText<HTMLInputElement>(/Current password/),
    password: screen.getByLabelText<HTMLInputElement>(/^New password/),
    confirmation: screen.getByLabelText<HTMLInputElement>(/Confirm new password/),
  };
}

describe("PasswordForm", () => {
  it("blocks mismatched confirmation without calling Gateway", async () => {
    const onSubmit = vi.fn<IPasswordFormProps["onSubmit"]>();
    const { current, password, confirmation } = renderForm(onSubmit);
    fireEvent.change(current, { target: { value: "Old-password1!" } });
    fireEvent.change(password, { target: { value: "New-password2!" } });
    fireEvent.change(confirmation, { target: { value: "Different-password3!" } });
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));
    await waitFor(() => expect(confirmation.validationMessage).toBe("Passwords do not match."));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it.each([false, true])(
    "clears all secrets and visibility after a submission (failure: %s)",
    async (fails) => {
      const onSubmit = vi.fn<IPasswordFormProps["onSubmit"]>();
      if (fails) onSubmit.mockRejectedValue(new Error("Rejected password"));
      else onSubmit.mockResolvedValue(undefined);
      const { current, password, confirmation } = renderForm(onSubmit);
      fireEvent.change(current, { target: { value: "Old-password1!" } });
      fireEvent.change(password, { target: { value: "New-password2!" } });
      fireEvent.change(confirmation, { target: { value: "New-password2!" } });
      for (const button of screen.getAllByRole("button", { name: "Show password" }))
        fireEvent.click(button);
      expect(password.type).toBe("text");
      fireEvent.keyDown(password, { key: "Enter", metaKey: true });
      await waitFor(() =>
        expect(onSubmit).toHaveBeenCalledWith({
          currentPassword: "Old-password1!",
          newPassword: "New-password2!",
          newPasswordConfirmation: "New-password2!",
        }),
      );
      await waitFor(() => expect(password.value).toBe(""));
      expect(current.value).toBe("");
      expect(confirmation.value).toBe("");
      expect(screen.queryByRole("button", { name: /Show password|Hide password/ })).toBeNull();
      fireEvent.change(password, { target: { value: "Another-password4!" } });
      expect(password.type).toBe("password");
    },
  );
});
