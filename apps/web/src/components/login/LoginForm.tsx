import { Alert, Button, Field, IconButton, Input, InputGroup, Stack } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import type { ILoginFormProps } from "@panteon/web/types/auth";
import type { FormEvent } from "react";
import { useState } from "react";
import { LuArrowRight, LuEye, LuEyeOff, LuLockKeyhole, LuMail } from "react-icons/lu";

export function LoginForm({ onSubmit, isPending, error }: Readonly<ILoginFormProps>) {
  const { t } = useLingui();
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;
    const data = new FormData(event.currentTarget);
    await onSubmit({
      email: String(data.get("email") ?? ""),
      password: String(data.get("password") ?? ""),
    });
  }

  function togglePassword() {
    setShowPassword((value) => !value);
  }

  return (
    <form onSubmit={submit}>
      <Stack gap="5">
        <Field.Root required>
          <Field.Label>
            <Trans>Email address</Trans>
          </Field.Label>
          <InputGroup startElement={<LuMail />}>
            <Input
              name="email"
              type="email"
              autoComplete="username"
              placeholder={t`you@example.com`}
              required
              disabled={isPending}
              size="lg"
              bg="app.surface"
              borderRadius="lg"
            />
          </InputGroup>
        </Field.Root>
        <Field.Root required>
          <Field.Label>
            <Trans>Password</Trans>
          </Field.Label>
          <InputGroup
            startElement={<LuLockKeyhole />}
            endElement={
              <IconButton
                type="button"
                variant="ghost"
                size="xs"
                disabled={isPending}
                aria-label={showPassword ? t`Hide password` : t`Show password`}
                aria-pressed={showPassword}
                onClick={togglePassword}
              >
                {showPassword ? <LuEyeOff /> : <LuEye />}
              </IconButton>
            }
          >
            <Input
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              disabled={isPending}
              size="lg"
              bg="app.surface"
              borderRadius="lg"
            />
          </InputGroup>
        </Field.Root>
        {error && (
          <Alert.Root status="error" borderRadius="lg" role="alert">
            <Alert.Indicator />
            <Alert.Content>{error}</Alert.Content>
          </Alert.Root>
        )}
        <Button
          type="submit"
          size="lg"
          colorPalette="purple"
          borderRadius="lg"
          mt="1"
          loading={isPending}
          loadingText={t`Signing in…`}
        >
          <Trans>Sign in</Trans>
          <LuArrowRight />
        </Button>
      </Stack>
    </form>
  );
}
