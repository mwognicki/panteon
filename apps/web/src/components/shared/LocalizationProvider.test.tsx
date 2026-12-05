import { useLocaleContext } from "@chakra-ui/react";
import { Plural, useLingui } from "@lingui/react/macro";
import { LocalizationProvider } from "@panteon/web/components/shared/LocalizationProvider";
import { useCountryFormatting } from "@panteon/web/hooks/localization/use-country-formatting";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";

afterEach(cleanup);

function Probe({ name = "probe" }: Readonly<{ name?: string }>) {
  const { t, i18n } = useLingui();
  const formatting = useCountryFormatting();
  const { dir } = useLocaleContext();
  return (
    <section data-testid={name} lang={i18n.locale} dir={dir}>
      <span>{t`Account`}</span>
      <output>{formatting.number(12345.67)}</output>
      <input aria-label="draft" defaultValue="" />
    </section>
  );
}

describe("LocalizationProvider", () => {
  it("switches language and country independently without resetting an unfinished edit", () => {
    const view = render(
      <LocalizationProvider language="pl" country="US">
        <Probe />
      </LocalizationProvider>,
    );
    expect(screen.getByText("Konto")).toBeDefined();
    expect(screen.getByText("12,345.67")).toBeDefined();
    fireEvent.change(screen.getByLabelText("draft"), { target: { value: "unfinished" } });
    view.rerender(
      <LocalizationProvider language="en" country="US">
        <Probe />
      </LocalizationProvider>,
    );
    expect(screen.getByText("Account")).toBeDefined();
    expect(screen.getByText("12,345.67")).toBeDefined();
    view.rerender(
      <LocalizationProvider language="en" country="PL">
        <Probe />
      </LocalizationProvider>,
    );
    expect(screen.getByText("Account")).toBeDefined();
    expect(screen.getByRole("status").textContent).toBe("12 345,67");
    expect(screen.getByLabelText<HTMLInputElement>("draft").value).toBe("unfinished");
  });

  it("keeps UI language and direction independent of an Arabic country profile", () => {
    render(
      <LocalizationProvider language="en" country="EG">
        <Probe />
      </LocalizationProvider>,
    );
    expect(screen.getByText("Account")).toBeDefined();
    expect(screen.getByTestId("probe").getAttribute("lang")).toBe("en");
    expect(screen.getByTestId("probe").getAttribute("dir")).toBe("ltr");
  });

  it("selects plural grammar from the UI language rather than the country's formatting language", () => {
    const view = render(
      <LocalizationProvider language="pl" country="US">
        <Plural value={2} one="one" few="few" other="other" />
      </LocalizationProvider>,
    );
    expect(screen.getByText("few")).toBeDefined();
    view.rerender(
      <LocalizationProvider language="en" country="PL">
        <Plural value={2} one="one" few="few" other="other" />
      </LocalizationProvider>,
    );
    expect(screen.getByText("other")).toBeDefined();
  });

  it("keeps translation and formatting instances scoped to their server-rendered trees", () => {
    const html = renderToString(
      <LocalizationProvider language="pl" country="PL">
        <Probe name="before" />
        <LocalizationProvider language="en" country="US">
          <Probe name="inside" />
        </LocalizationProvider>
        <Probe name="after" />
      </LocalizationProvider>,
    );
    const tree = new DOMParser().parseFromString(html, "text/html");
    expect(tree.querySelector('[data-testid="before"]')?.textContent).toContain("Konto12 345,67");
    expect(tree.querySelector('[data-testid="inside"]')?.textContent).toContain("Account12,345.67");
    expect(tree.querySelector('[data-testid="after"]')?.textContent).toContain("Konto12 345,67");
  });
});
