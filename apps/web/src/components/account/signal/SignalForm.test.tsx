import { ChakraProvider } from "@chakra-ui/react";
import { setupI18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { messages } from "@panteon/web/locales/en/messages.po";
import { system } from "@panteon/web/theme";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { ISignalFormProps } from "./SignalForm";
import { SignalForm } from "./SignalForm";

vi.mock("@tanstack/react-router", () => ({ useHydrated: () => true }));

afterEach(cleanup);

function renderForm(props: Partial<ISignalFormProps> = {}) {
  const i18n = setupI18n({ locale: "en", messages: { en: messages } });
  const onSubmit = vi.fn<ISignalFormProps["onSubmit"]>().mockResolvedValue(undefined);
  function form(overrides: Partial<ISignalFormProps>) {
    return (
      <I18nProvider i18n={i18n}>
        <ChakraProvider value={system}>
          <SignalForm
            signalAppIdentifier="old.01"
            onSubmit={onSubmit}
            isPending={false}
            isDisabled={false}
            {...props}
            {...overrides}
          />
        </ChakraProvider>
      </I18nProvider>
    );
  }
  const result = render(form({}));
  return {
    ...result,
    onSubmit,
    refresh: (overrides: Partial<ISignalFormProps>) => result.rerender(form(overrides)),
  };
}

describe("SignalForm", () => {
  it("skips unchanged input and adopts Gateway normalization as a clean saved value", async () => {
    const onSubmit = vi.fn<ISignalFormProps["onSubmit"]>().mockResolvedValue("alice.01");
    const { refresh } = renderForm({ onSubmit });
    const input = screen.getByLabelText<HTMLInputElement>("Signal identifier");
    const save = screen.getByRole<HTMLButtonElement>("button", { name: "Save Signal identifier" });
    expect(save.disabled).toBe(true);

    fireEvent.change(input, { target: { value: "  ALICE.01  " } });
    fireEvent.click(save);
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ signalAppIdentifier: "  ALICE.01  " }),
    );
    await waitFor(() => expect(input.value).toBe("alice.01"));
    await waitFor(() => expect(save.disabled).toBe(true));
    fireEvent.click(save);
    expect(onSubmit).toHaveBeenCalledOnce();

    refresh({ signalAppIdentifier: "remote.02" });
    await waitFor(() => expect(input.value).toBe("remote.02"));
  });

  it.each(["metaKey", "ctrlKey"])(
    "clears the identifier explicitly and submits null with %s+Enter",
    async (modifier) => {
      const { onSubmit } = renderForm();
      onSubmit.mockResolvedValue(null);
      const input = screen.getByLabelText<HTMLInputElement>("Signal identifier");
      fireEvent.click(screen.getByRole("button", { name: "Clear Signal identifier" }));
      expect(input.value).toBe("");
      expect(onSubmit).not.toHaveBeenCalled();
      fireEvent.keyDown(input, { key: "Enter", [modifier]: true });
      await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ signalAppIdentifier: null }));
      await waitFor(() =>
        expect(
          screen.getByRole<HTMLButtonElement>("button", { name: "Save Signal identifier" })
            .disabled,
        ).toBe(true),
      );
    },
  );

  it("preserves a dirty identifier across background refreshes and failed saves", async () => {
    const onSubmit = vi.fn<ISignalFormProps["onSubmit"]>().mockRejectedValue(new Error("Rejected"));
    const { refresh } = renderForm({ onSubmit });
    const input = screen.getByLabelText<HTMLInputElement>("Signal identifier");
    refresh({ signalAppIdentifier: "updated.02" });
    await waitFor(() => expect(input.value).toBe("updated.02"));
    fireEvent.change(input, { target: { value: "Unfinished draft" } });
    refresh({ signalAppIdentifier: "remote.03" });
    expect(input.value).toBe("Unfinished draft");
    fireEvent.click(screen.getByRole("button", { name: "Save Signal identifier" }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ signalAppIdentifier: "Unfinished draft" }),
    );
    await waitFor(() => expect(input.disabled).toBe(false));
    refresh({ signalAppIdentifier: "remote.03", error: "Enter a valid Signal identifier." });
    expect(input.value).toBe("Unfinished draft");
    expect(screen.getByRole("alert").textContent).toContain("Enter a valid Signal identifier.");
  });

  it("retains the submitted value when refresh is unavailable and adopts a later server projection", async () => {
    const { onSubmit, refresh } = renderForm();
    const input = screen.getByLabelText<HTMLInputElement>("Signal identifier");
    fireEvent.change(input, { target: { value: " ALICE.01 " } });
    fireEvent.click(screen.getByRole("button", { name: "Save Signal identifier" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    await waitFor(() =>
      expect(
        screen.getByRole<HTMLButtonElement>("button", { name: "Save Signal identifier" }).disabled,
      ).toBe(true),
    );
    expect(input.value).toBe(" ALICE.01 ");
    refresh({ signalAppIdentifier: "alice.01" });
    await waitFor(() => expect(input.value).toBe("alice.01"));
  });
});
