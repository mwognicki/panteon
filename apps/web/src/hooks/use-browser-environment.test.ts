import { useBrowserEnvironment } from "@panteon/web/hooks/use-browser-environment";
import { cleanup, fireEvent, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("useBrowserEnvironment", () => {
  it("keeps only the two-letter language from a browser preference containing script and country", () => {
    vi.spyOn(navigator, "languages", "get").mockReturnValue(["zh-Hant-TW", "en-US"]);
    const { result } = renderHook(useBrowserEnvironment);
    expect(result.current.language).toBe("zh");
  });

  it("skips malformed or unsupported code shapes and observes browser preference changes", () => {
    let languages = ["bad..tag", "fil-PH", "PL_pl"];
    vi.spyOn(navigator, "languages", "get").mockImplementation(() => languages);
    const { result } = renderHook(useBrowserEnvironment);
    expect(result.current.language).toBe("pl");

    languages = ["en-GB"];
    fireEvent(window, new Event("languagechange"));
    expect(result.current.language).toBe("en");

    languages = ["de-DE"];
    fireEvent.focus(window);
    expect(result.current.language).toBe("de");
  });
});
