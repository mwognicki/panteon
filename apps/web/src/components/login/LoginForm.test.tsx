import { ChakraProvider } from "@chakra-ui/react";
import { setupI18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import type { ILoginFormProps } from "@panteon/web/components/login/LoginForm";
import { messages } from "@panteon/web/locales/en/messages.po";
import { system } from "@panteon/web/theme";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LoginForm } from "./LoginForm";

vi.mock("@tanstack/react-router", () => ({ useHydrated: () => true }));

afterEach(cleanup);

function renderForm(onSubmit: ILoginFormProps["onSubmit"]) {
  const i18n = setupI18n({ locale: "en", messages: { en: messages } });
  return render(
    <I18nProvider i18n={i18n}>
      <ChakraProvider value={system}>
        <LoginForm onSubmit={onSubmit} isPending={false} />
      </ChakraProvider>
    </I18nProvider>,
  );
}

describe("LoginForm", () => {
  it("retains the email but clears the password and visibility after a failed sign-in", async () => {
    let rejectSignIn!: (reason: Error) => void;
    const pendingSignIn = new Promise<void>((_, reject) => {
      rejectSignIn = reject;
    });
    const onSubmit = vi
      .fn<ILoginFormProps["onSubmit"]>()
      .mockReturnValueOnce(pendingSignIn)
      .mockResolvedValue(undefined);
    renderForm(onSubmit);

    const email = screen.getByLabelText<HTMLInputElement>(/Email address/);
    const password = screen.getByLabelText<HTMLInputElement>(/^Password/);
    const signIn = screen.getByRole<HTMLButtonElement>("button", { name: /Sign in/ });
    fireEvent.change(email, { target: { value: "person@example.com" } });
    fireEvent.change(password, { target: { value: "first-attempt" } });
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(password.type).toBe("text");

    fireEvent.click(signIn);
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(signIn.disabled).toBe(true);

    await act(async () => rejectSignIn(new Error("Rejected credentials")));
    await waitFor(() => expect(password.value).toBe(""));
    expect(email.value).toBe("person@example.com");
    expect(password.type).toBe("password");
    expect(screen.queryByRole("button", { name: /Show password|Hide password/ })).toBeNull();

    fireEvent.change(password, { target: { value: "second-attempt" } });
    fireEvent.click(signIn);
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(2));
    expect(onSubmit).toHaveBeenLastCalledWith({
      email: "person@example.com",
      password: "second-attempt",
    });
  });

  it("hides the password control when emptied and conceals the next entered password", () => {
    renderForm(vi.fn<ILoginFormProps["onSubmit"]>());
    const password = screen.getByLabelText<HTMLInputElement>(/^Password/);

    fireEvent.change(password, { target: { value: "visible-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    fireEvent.change(password, { target: { value: "" } });
    expect(screen.queryByRole("button", { name: /Show password|Hide password/ })).toBeNull();

    fireEvent.change(password, { target: { value: "new-password" } });
    expect(password.type).toBe("password");
    expect(screen.getByRole("button", { name: "Show password" })).toBeDefined();
  });
});
