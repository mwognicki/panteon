import { ChakraProvider } from "@chakra-ui/react";
import { LocalizationPreferences } from "@panteon/web/components/account/localization/LocalizationPreferences";
import type { ILocalizationPreferencesProps } from "@panteon/web/components/account/localization/LocalizationPreferences";
import { LocalizationProvider } from "@panteon/web/components/shared/LocalizationProvider";
import { system } from "@panteon/web/theme";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({ useHydrated: () => true }));
const scroll = vi.fn();
const originalScroll = Object.getOwnPropertyDescriptor(Element.prototype, "scrollIntoView");
beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  Object.defineProperty(Element.prototype, "scrollIntoView", { configurable: true, value: scroll });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  if (originalScroll) Object.defineProperty(Element.prototype, "scrollIntoView", originalScroll);
  else Reflect.deleteProperty(Element.prototype, "scrollIntoView");
});

function renderPreferences(props: Partial<ILocalizationPreferencesProps> = {}) {
  const onSaveLanguage = vi
    .fn<ILocalizationPreferencesProps["onSaveLanguage"]>()
    .mockResolvedValue(undefined);
  const onSaveCountry = vi
    .fn<ILocalizationPreferencesProps["onSaveCountry"]>()
    .mockResolvedValue(undefined);
  const onSaveTimezone = vi
    .fn<ILocalizationPreferencesProps["onSaveTimezone"]>()
    .mockResolvedValue(undefined);
  function form(overrides: Partial<ILocalizationPreferencesProps>) {
    return (
      <LocalizationProvider language="en" country="US">
        <ChakraProvider value={system}>
          <LocalizationPreferences
            language={{ app: "en", preferred: "en", browser: "en" }}
            country="US"
            timezone="Europe/Warsaw"
            browserTimezone="America/New_York"
            availableLanguages={["en", "pl"]}
            isLoadingLanguages={false}
            hasLanguagesError={false}
            onRetryLanguages={vi.fn()}
            isSaving={false}
            isSavingLanguage={false}
            isSavingCountry={false}
            isSavingTimezone={false}
            isDisabled={false}
            onSaveLanguage={onSaveLanguage}
            onSaveCountry={onSaveCountry}
            onSaveTimezone={onSaveTimezone}
            {...props}
            {...overrides}
          />
        </ChakraProvider>
      </LocalizationProvider>
    );
  }
  const view = render(form({}));
  return {
    ...view,
    onSaveLanguage,
    onSaveCountry,
    onSaveTimezone,
    refresh: (overrides: Partial<ILocalizationPreferencesProps>) => view.rerender(form(overrides)),
  };
}

async function open(field: string, searchLabel?: string, query?: string) {
  fireEvent.click(screen.getByRole("button", { name: field }));
  if (searchLabel) {
    const search = await screen.findByLabelText(searchLabel);
    if (query) fireEvent.change(search, { target: { value: query } });
    return search;
  }
  await screen.findByRole("dialog", { name: field });
}

describe("LocalizationPreferences", () => {
  it("uses non-editable triggers and native language names without a language search or browser option", async () => {
    const { onSaveLanguage, onSaveCountry, onSaveTimezone } = renderPreferences();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("button", { name: /Save/ })).toBeNull();
    await open("Language");
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByText(/browser language/i)).toBeNull();
    expect(screen.queryByRole("button", { name: "Polish" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "polski" }));
    await waitFor(() => expect(onSaveLanguage).toHaveBeenCalledWith("pl"));
    expect(onSaveCountry).not.toHaveBeenCalled();
    expect(onSaveTimezone).not.toHaveBeenCalled();
  });

  it("searches the complete local country choices by ISO code and persists a country without changing other settings", async () => {
    const { onSaveLanguage, onSaveCountry, onSaveTimezone } = renderPreferences();
    const trigger = screen.getByRole("button", { name: "Country" });
    expect(trigger.textContent).toBe("United States of America");
    expect(trigger.querySelector("svg")).not.toBeNull();
    await open("Country", "Search countries", "GQ");
    const option = screen.getByRole("button", { name: "Equatorial Guinea GQ" });
    expect(option.querySelector("svg")).not.toBeNull();
    fireEvent.click(option);
    await waitFor(() => expect(onSaveCountry).toHaveBeenCalledWith("GQ"));
    expect(onSaveLanguage).not.toHaveBeenCalled();
    expect(onSaveTimezone).not.toHaveBeenCalled();
  });

  it("applies a browser country only on Detect and rejects excluded country candidates", async () => {
    const { onSaveCountry, refresh } = renderPreferences({ browserCountry: "PL" });
    refresh({ browserCountry: "GQ" });
    expect(onSaveCountry).not.toHaveBeenCalled();
    await open("Country", "Search countries");
    expect(screen.queryByText("Antarctica")).toBeNull();
    expect(screen.queryByText("Svalbard and Jan Mayen")).toBeNull();
    fireEvent.click(
      within(screen.getByRole("dialog", { name: "Country" })).getByRole("button", {
        name: "Detect browser country",
      }),
    );
    await waitFor(() => expect(onSaveCountry).toHaveBeenCalledWith("GQ"));
    refresh({ browserCountry: "AQ" });
    await open("Country", "Search countries");
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Detect browser country" }).disabled,
    ).toBe(true);
    expect(screen.queryByRole("status")).toBeNull();
    expect(onSaveCountry).toHaveBeenCalledOnce();
  });

  it("can detect country and time zone directly without opening either popover", async () => {
    const { onSaveCountry, onSaveTimezone } = renderPreferences({ browserCountry: "GQ" });
    fireEvent.click(screen.getByRole("button", { name: "Detect browser country" }));
    await waitFor(() => expect(onSaveCountry).toHaveBeenCalledWith("GQ"));
    fireEvent.click(screen.getByRole("button", { name: "Detect browser time zone" }));
    await waitFor(() => expect(onSaveTimezone).toHaveBeenCalledWith("America/New_York"));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "Country" }).getAttribute("aria-expanded")).toBe(
      "false",
    );
    expect(screen.getByRole("button", { name: "Time zone" }).getAttribute("aria-expanded")).toBe(
      "false",
    );
  });

  it("keeps country and timezone usable if supported languages cannot be loaded", async () => {
    const { onSaveCountry, onSaveTimezone } = renderPreferences({
      availableLanguages: [],
      hasLanguagesError: true,
    });
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Language" }).disabled).toBe(true);
    await open("Country", "Search countries", "PL");
    fireEvent.click(screen.getByRole("button", { name: "Poland PL" }));
    await waitFor(() => expect(onSaveCountry).toHaveBeenCalledWith("PL"));
    await open("Time zone", "Search time zones", "UTC");
    fireEvent.click(screen.getByRole("button", { name: "UTC +00:00" }));
    await waitFor(() => expect(onSaveTimezone).toHaveBeenCalledWith("UTC"));
  });

  it("persists only an explicit selection or detection, preserves timezone identifiers, and clears immediately", async () => {
    const { onSaveTimezone, refresh } = renderPreferences();
    refresh({ browserTimezone: "Pacific/Auckland" });
    expect(onSaveTimezone).not.toHaveBeenCalled();
    await open("Time zone", "Search time zones");
    fireEvent.click(
      within(screen.getByRole("dialog", { name: "Time zone" })).getByRole("button", {
        name: "Detect browser time zone",
      }),
    );
    await waitFor(() => expect(onSaveTimezone).toHaveBeenCalledWith("Pacific/Auckland"));
    // Detection waits for the server projection rather than replacing the saved field optimistically.
    refresh({ timezone: "Pacific/Auckland" });
    await open("Time zone", "Search time zones", "New York");
    fireEvent.click(screen.getByRole("button", { name: /^America\/New York [-+]\d{2}:\d{2}$/ }));
    await waitFor(() => expect(onSaveTimezone).toHaveBeenCalledWith("America/New_York"));
    refresh({ timezone: "America/New_York" });
    fireEvent.click(screen.getByRole("button", { name: "Clear time zone" }));
    await waitFor(() => expect(onSaveTimezone).toHaveBeenCalledWith(null));
  });

  it("retains the saved value after a failed change and allows retry by selecting again", async () => {
    const onSaveCountry = vi
      .fn<ILocalizationPreferencesProps["onSaveCountry"]>()
      .mockRejectedValue(new Error("Offline"));
    const { refresh } = renderPreferences({ onSaveCountry });
    await open("Country", "Search countries", "GQ");
    fireEvent.click(screen.getByRole("button", { name: "Equatorial Guinea GQ" }));
    await waitFor(() => expect(onSaveCountry).toHaveBeenCalledOnce());
    refresh({ countryError: "Country update failed." });
    expect(screen.getByRole("alert").textContent).toContain("Country update failed.");
    expect(screen.getByRole("button", { name: "Country" }).textContent).toContain("United States");
    await open("Country", "Search countries", "GQ");
    fireEvent.click(screen.getByRole("button", { name: "Equatorial Guinea GQ" }));
    await waitFor(() => expect(onSaveCountry).toHaveBeenCalledTimes(2));
  });

  it.each(["Country", "Time zone"])(
    "opens %s at the selected item while focusing search",
    async (field) => {
      renderPreferences();
      const trigger = screen.getByRole("button", { name: field });
      fireEvent.keyDown(trigger, { key: "ArrowDown" });
      const search = await screen.findByRole("textbox", {
        name: field === "Country" ? "Search countries" : "Search time zones",
      });
      await waitFor(() => expect(document.activeElement).toBe(search));
      await waitFor(() =>
        expect(
          scroll.mock.contexts.some(
            (node) => (node as HTMLElement).getAttribute("aria-current") === "true",
          ),
        ).toBe(true),
      );
    },
  );

  it.each(["isSavingLanguage", "isSavingCountry", "isSavingTimezone"] as const)(
    "shows the shared progress modal for %s",
    async (key) => {
      renderPreferences({ [key]: true, isSaving: true });
      expect(
        await screen.findByRole("dialog", { name: "Saving localization settings…" }),
      ).toBeDefined();
      expect(screen.queryByRole("status")).toBeNull();
    },
  );
});
