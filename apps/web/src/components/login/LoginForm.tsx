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
import type { TLoginWithPasswordMutationVariables } from "@panteon/web/generated/graphql";
import { useHydrated } from "@tanstack/react-router";
import type { ChangeEvent } from "react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { LuArrowRight, LuEye, LuEyeOff, LuLockKeyhole, LuMail } from "react-icons/lu";

export interface ILoginFormProps {
  onSubmit: (input: TLoginWithPasswordMutationVariables["input"]) => Promise<void>;
  isPending: boolean;
  error?: string;
}

export function LoginForm({ onSubmit, isPending, error }: Readonly<ILoginFormProps>) {
  const { t } = useLingui();
  const isHydrated = useHydrated();
  const [showPassword, setShowPassword] = useState(false);
  const {
    control,
    register,
    handleSubmit,
    resetField,
    formState: { isSubmitting },
  } = useForm<TLoginWithPasswordMutationVariables["input"]>({
    defaultValues: { email: "", password: "" },
    shouldUseNativeValidation: true,
  });
  const password = useWatch({ control, name: "password" });
  const hasPassword = password.length > 0;
  const isBusy = isPending || isSubmitting;

  async function submit(input: TLoginWithPasswordMutationVariables["input"]) {
    if (!isHydrated || isBusy) return;
    try {
      await onSubmit(input);
    } catch {
      resetField("password");
      setShowPassword(false);
    }
  }

  function togglePassword() {
    setShowPassword((value) => !value);
  }

  function updatePassword(event: ChangeEvent<HTMLInputElement>) {
    if (!event.target.value) setShowPassword(false);
  }

  return (
    <form method="post" action="/api/auth/login" onSubmit={handleSubmit(submit)}>
      <Stack gap="app.controlGap">
        <Field.Root required>
          <Field.Label>
            <Trans>Email address</Trans>
          </Field.Label>
          <InputGroup startElement={<LuMail />}>
            <Input
              {...register("email", { required: t`Enter your email address.` })}
              type="email"
              autoComplete="username"
              placeholder={t`you@example.com`}
              required
              disabled={!isHydrated || isBusy}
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
                  disabled={isBusy}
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
              {...register("password", {
                required: t`Enter your password.`,
                onChange: updatePassword,
              })}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              disabled={!isHydrated || isBusy}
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
          disabled={!isHydrated || isBusy}
          loading={isBusy}
          loadingText={t`Signing in…`}
        >
          <Trans>Sign in</Trans>
          <Icon as={LuArrowRight} boxSize="3.5" />
        </Button>
      </Stack>
    </form>
  );
}
