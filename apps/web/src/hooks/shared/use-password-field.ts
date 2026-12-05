import type { TUpdateUserPasswordInput } from "@panteon/web/generated/graphql";
import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";

export function usePasswordField(
  value: string,
  registration: UseFormRegisterReturn<keyof TUpdateUserPasswordInput>,
) {
  const [isVisible, setVisible] = useState(false);
  const hasValue = value.length > 0;

  useEffect(() => {
    if (!value) setVisible(false);
  }, [value]);

  function toggle() {
    setVisible((visible) => !visible);
  }

  async function change(event: ChangeEvent<HTMLInputElement>) {
    if (!event.target.value) setVisible(false);
    await registration.onChange(event);
  }

  return { isVisible, hasValue, toggle, change };
}
