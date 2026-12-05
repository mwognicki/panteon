import { ChakraProvider } from "@chakra-ui/react";
import type { ICountdownButtonProps } from "@panteon/web/components/shared/CountdownButton";
import { LocalizationProvider } from "@panteon/web/components/shared/LocalizationProvider";
import { system } from "@panteon/web/theme";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CountdownButton } from "./CountdownButton";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function renderButton(props: ICountdownButtonProps, country = "US") {
  return render(
    <LocalizationProvider language="en" country={country}>
      <ChakraProvider value={system}>
        <CountdownButton {...props}>Cancel</CountdownButton>
      </ChakraProvider>
    </LocalizationProvider>,
  );
}

describe("CountdownButton", () => {
  it("formats the visible countdown using country while retaining the English action", () => {
    renderButton({ onTimeout: vi.fn() }, "NP");
    expect(screen.getByRole("button", { name: /Cancel/ })).toBeDefined();
    expect(screen.getByText("(५)")).toBeDefined();
  });
  it("counts down and invokes the timeout action once at five seconds", () => {
    const onTimeout = vi.fn();
    renderButton({ onTimeout });
    expect(screen.getByText("(5)")).toBeDefined();

    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(screen.getByText("(1)")).toBeDefined();
    expect(onTimeout).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onTimeout).toHaveBeenCalledOnce();
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(onTimeout).toHaveBeenCalledOnce();
  });

  it("stops the timeout when the button is clicked", () => {
    const onClick = vi.fn();
    const onTimeout = vi.fn();
    renderButton({ onClick, onTimeout });

    fireEvent.click(screen.getByRole("button", { name: /^Cancel/ }));
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(onClick).toHaveBeenCalledOnce();
    expect(onTimeout).not.toHaveBeenCalled();
  });

  it("clears an unmounted countdown and starts a fresh one when mounted again", () => {
    const onTimeout = vi.fn();
    const first = renderButton({ onTimeout });
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    first.unmount();
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(onTimeout).not.toHaveBeenCalled();

    renderButton({ onTimeout });
    expect(screen.getByText("(5)")).toBeDefined();
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(onTimeout).toHaveBeenCalledOnce();
  });
});
