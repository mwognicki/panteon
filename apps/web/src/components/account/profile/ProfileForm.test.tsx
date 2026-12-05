import { ChakraProvider } from "@chakra-ui/react";
import { setupI18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import type { IProfileFormProps } from "@panteon/web/components/account/profile/ProfileForm";
import { messages } from "@panteon/web/locales/en/messages.po";
import { system } from "@panteon/web/theme";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ProfileForm } from "./ProfileForm";

vi.mock("@tanstack/react-router", () => ({ useHydrated: () => true }));

afterEach(cleanup);

const PROFILE: IProfileFormProps["profile"] = {
  country: "US",
  language: { app: "en", browser: null, preferred: null },
  id: "profile-1",
  createdAt: "2026-12-01T00:00:00Z",
  updatedAt: "2026-12-01T00:00:00Z",
  email: "person@example.com",
  firstname: "Ada",
  lastname: "Lovelace",
  isPrimary: true,
  timezone: null,
  signalAppIdentifier: null,
};

function renderForm(props: Partial<IProfileFormProps> = {}) {
  const i18n = setupI18n({ locale: "en", messages: { en: messages } });
  const onSubmit = vi.fn<IProfileFormProps["onSubmit"]>().mockResolvedValue(undefined);
  function form(overrides: Partial<IProfileFormProps>) {
    return (
      <I18nProvider i18n={i18n}>
        <ChakraProvider value={system}>
          <ProfileForm
            profile={PROFILE}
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
    refresh: (overrides: Partial<IProfileFormProps>) => result.rerender(form(overrides)),
  };
}

describe("ProfileForm", () => {
  it.each(["metaKey", "ctrlKey"])(
    "submits changed names with %s+Enter and blocks resubmitting saved values",
    async (modifier) => {
      const { onSubmit } = renderForm();
      const save = screen.getByRole<HTMLButtonElement>("button", { name: "Save changes" });
      expect(save.disabled).toBe(true);

      const first = screen.getByLabelText("First name");
      fireEvent.change(first, { target: { value: "" } });
      fireEvent.keyDown(first, { key: "Enter", [modifier]: true });
      await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ firstname: null }));
      await waitFor(() => expect(save.disabled).toBe(true));
      fireEvent.keyDown(first, { key: "Enter", [modifier]: true });
      expect(onSubmit).toHaveBeenCalledOnce();
    },
  );

  it("keeps dirty input while refreshing pristine fields and retains drafts after mutation failure", async () => {
    const onSubmit = vi.fn<IProfileFormProps["onSubmit"]>().mockRejectedValue(new Error("Offline"));
    const { refresh } = renderForm({ onSubmit });
    const first = screen.getByLabelText<HTMLInputElement>("First name");
    const last = screen.getByLabelText<HTMLInputElement>("Last name");
    fireEvent.change(first, { target: { value: "Grace" } });

    refresh({ profile: { ...PROFILE, firstname: "Augusta", lastname: "Byron" } });
    await waitFor(() => expect(last.value).toBe("Byron"));
    expect(first.value).toBe("Grace");
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ firstname: "Grace" }));
    await waitFor(() => expect(first.disabled).toBe(false));
    expect(first.value).toBe("Grace");
    expect(last.value).toBe("Byron");
  });
});
