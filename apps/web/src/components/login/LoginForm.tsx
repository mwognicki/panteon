import {
  Alert,
  Button,
  Field,
  HStack,
  Icon,
  IconButton,
  Input,
  InputGroup,
  Link,
  Stack,
} from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import type { ILoginFormProps } from "@panteon/web/types/auth";
import { useHydrated } from "@tanstack/react-router";
import type { ChangeEvent, FormEvent } from "react";
import { useState } from "react";
import { LuArrowRight, LuEye, LuEyeOff, LuLockKeyhole, LuMail } from "react-icons/lu";

export function LoginForm({ onSubmit, isPending, error }: Readonly<ILoginFormProps>) {
  const { t } = useLingui();
  const isHydrated = useHydrated();
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const hasPassword = password.length > 0;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;
    const data = new FormData(event.currentTarget);
    try {
      await onSubmit({
        email: String(data.get("email") ?? ""),
        password: String(data.get("password") ?? ""),
      });
    } catch {
      setPassword("");
      setShowPassword(false);
    }
  }

  function togglePassword() {
    setShowPassword((value) => !value);
  }

  function updatePassword(event: ChangeEvent<HTMLInputElement>) {
    setPassword(event.target.value);
    if (!event.target.value) setShowPassword(false);
  }

  return (
    <form method="post" action="/api/auth/login" onSubmit={submit}>
      <Stack gap="app.controlGap">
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
              disabled={!isHydrated || isPending}
              size="lg"
            />
          </InputGroup>
        </Field.Root>
        <Field.Root required>
          <HStack width="full" justify="space-between" gap="app.inlineGap">
            <Field.Label>
              <Trans>Password</Trans>
            </Field.Label>
            <Link as="button" type="button" fontSize="xs" fontWeight="normal">
              <Trans>Reset password</Trans>
            </Link>
          </HStack>
          <InputGroup
            startElement={<LuLockKeyhole />}
            endElement={
              hasPassword && (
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
              )
            }
          >
            <Input
              name="password"
              value={password}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              onChange={updatePassword}
              required
              disabled={!isHydrated || isPending}
              size="lg"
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
          bgGradient="to-b"
          gradientFrom="app.accentHighlight"
          gradientTo="app.accent"
          _hover={{ gradientFrom: "app.accent", gradientTo: "app.accentDeep" }}
          borderRadius="lg"
          mt="app.compactGap"
          disabled={!isHydrated || isPending}
          loading={isPending}
          loadingText={t`Signing in…`}
        >
          <Trans>Sign in</Trans>
          <Icon as={LuArrowRight} boxSize="3.5" />
        </Button>
      </Stack>
    </form>
  );
}
