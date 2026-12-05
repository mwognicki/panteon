import { ChakraProvider } from "@chakra-ui/react";
import { setupI18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { messages } from "@panteon/web/locales/en/messages.po";
import { system } from "@panteon/web/theme";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ITimezoneFormProps } from "./TimezoneForm";
import { TimezoneForm } from "./TimezoneForm";

vi.mock("@tanstack/react-router", () => ({ useHydrated: () => true }));

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function renderForm(props: Partial<ITimezoneFormProps> = {}) {
  const i18n = setupI18n({ locale: "en", messages: { en: messages } });
  const onSubmit = vi.fn<ITimezoneFormProps["onSubmit"]>().mockResolvedValue(undefined);
  function form(overrides: Partial<ITimezoneFormProps>) {
    return (
      <I18nProvider i18n={i18n}>
        <ChakraProvider value={system}>
          <TimezoneForm
            timezone="Europe/Warsaw"
            browserTimezone="America/New_York"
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
    refresh: (overrides: Partial<ITimezoneFormProps>) => result.rerender(form(overrides)),
  };
}

describe("TimezoneForm", () => {
  it("uses the current browser candidate only when Detect is clicked and waits for Save", async () => {
    const { onSubmit, refresh } = renderForm();
    const input = screen.getByLabelText<HTMLInputElement>("Time zone");
    const save = screen.getByRole<HTMLButtonElement>("button", { name: "Save time zone" });
    expect(input.value).toBe("Europe/Warsaw");
    expect(save.disabled).toBe(true);

    refresh({ browserTimezone: "Pacific/Auckland" });
    expect(input.value).toBe("Europe/Warsaw");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    const search = await screen.findByRole("textbox", { name: "Search time zones" });
    await waitFor(() => expect(document.activeElement).toBe(search));
    fireEvent.click(screen.getByRole("button", { name: "Detect browser time zone" }));
    await waitFor(() => expect(input.value).toBe("Pacific/Auckland"));
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.click(save);
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ timezone: "Pacific/Auckland" }));
    await waitFor(() => expect(save.disabled).toBe(true));
    fireEvent.click(save);
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it.each(["metaKey", "ctrlKey"])(
    "clears the stored zone explicitly with X and submits null with %s+Enter",
    async (modifier) => {
      const { onSubmit } = renderForm();
      const input = screen.getByLabelText<HTMLInputElement>("Time zone");
      fireEvent.click(screen.getByRole("button", { name: "Clear time zone" }));
      await waitFor(() => expect(input.value).toBe(""));
      expect(document.activeElement).toBe(input);
      expect(onSubmit).not.toHaveBeenCalled();

      fireEvent.keyDown(input, { key: "Enter", [modifier]: true });
      await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ timezone: null }));
      await waitFor(() =>
        expect(
          screen.getByRole<HTMLButtonElement>("button", { name: "Save time zone" }).disabled,
        ).toBe(true),
      );
    },
  );

  it("refreshes pristine values and retains dirty input after refresh and failed submission", async () => {
    const onSubmit = vi
      .fn<ITimezoneFormProps["onSubmit"]>()
      .mockRejectedValue(new Error("Offline"));
    const { refresh } = renderForm({ onSubmit });
    const input = screen.getByLabelText<HTMLInputElement>("Time zone");
    refresh({ timezone: "Asia/Tokyo" });
    await waitFor(() => expect(input.value).toBe("Asia/Tokyo"));

    fireEvent.click(input);
    fireEvent.change(await screen.findByRole("textbox", { name: "Search time zones" }), {
      target: { value: "London" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Europe/London", exact: true }));
    refresh({ timezone: "UTC" });
    expect(input.value).toBe("Europe/London");
    fireEvent.click(screen.getByRole("button", { name: "Save time zone" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ timezone: "Europe/London" }));
    await waitFor(() => expect(input.disabled).toBe(false));
    refresh({ timezone: "UTC", error: "Save failed." });
    expect(input.value).toBe("Europe/London");
    expect(screen.getByRole("alert").textContent).toContain("Save failed.");
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Save time zone" }).disabled).toBe(
      false,
    );
  });

  it("rejects an invalid zone without making a request", async () => {
    const { onSubmit } = renderForm({ browserTimezone: "Not/A_Zone" });
    fireEvent.click(screen.getByLabelText("Time zone"));
    fireEvent.click(await screen.findByRole("button", { name: "Detect browser time zone" }));
    fireEvent.click(screen.getByRole("button", { name: "Save time zone" }));
    await screen.findByText("Choose a valid time zone or clear this field.");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("keeps zone selection available when browser detection is unavailable", async () => {
    const { onSubmit } = renderForm({ browserTimezone: undefined });
    fireEvent.click(screen.getByLabelText("Time zone"));
    expect(
      (await screen.findByRole<HTMLButtonElement>("button", { name: "Detect browser time zone" }))
        .disabled,
    ).toBe(true);
    expect(screen.getByLabelText<HTMLInputElement>("Time zone").disabled).toBe(false);
    expect(screen.getByRole("status").textContent).toBe("Your browser’s time zone is unavailable.");
    fireEvent.click(screen.getByRole("button", { name: "UTC", exact: true }));
    await waitFor(() =>
      expect(screen.getByLabelText<HTMLInputElement>("Time zone").value).toBe("UTC"),
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("searches and displays spaces while preserving the original identifier in the request", async () => {
    const { onSubmit } = renderForm();
    const input = screen.getByLabelText<HTMLInputElement>("Time zone");
    fireEvent.click(input);
    const search = await screen.findByRole("textbox", { name: "Search time zones" });
    fireEvent.change(search, { target: { value: "New York" } });
    expect(input.value).toBe("Europe/Warsaw");
    fireEvent.click(screen.getByRole("button", { name: "America/New York", exact: true }));
    await waitFor(() => expect(input.value).toBe("America/New York"));
    fireEvent.click(screen.getByRole("button", { name: "Save time zone" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ timezone: "America/New_York" }));
  });

  it("leaves the draft unchanged when the search has no matching zones", async () => {
    const { onSubmit } = renderForm();
    const input = screen.getByLabelText<HTMLInputElement>("Time zone");
    fireEvent.click(input);
    fireEvent.change(await screen.findByRole("textbox", { name: "Search time zones" }), {
      target: { value: "No such place" },
    });
    expect(screen.getByRole("status").textContent).toBe("No time zones found.");
    expect(input.value).toBe("Europe/Warsaw");
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
