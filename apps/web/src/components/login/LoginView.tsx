import { Heading, Stack, Text } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { LoginForm } from "@panteon/web/components/login/LoginForm";
import { LoginHelp } from "@panteon/web/components/login/LoginHelp";
import { useLogin } from "@panteon/web/hooks/authentication/use-authentication";
import { useLoginHelp } from "@panteon/web/hooks/authentication/use-login-help";
import { AuthenticationError } from "@panteon/web/lib/authentication-error";

export function LoginView() {
  const { t } = useLingui();
  const login = useLogin();
  const isHelpVisible = useLoginHelp();
  let error: string | undefined;
  if (login.isError) {
    error =
      login.error instanceof AuthenticationError && login.error.status === 401
        ? t`The email or password is incorrect.`
        : t`We couldn’t sign you in. Please try again.`;
  }

  return (
    <Stack gap="app.contentGap">
      <Stack textAlign="center" gap="app.headingGap">
        <Heading as="h1" size="3xl" letterSpacing="tight">
          <Trans>Welcome back</Trans>
        </Heading>
        <Text color="app.muted">
          <Trans>Sign in to your Panteon workspace.</Trans>
        </Text>
      </Stack>
      <LoginForm
        onSubmit={login.mutateAsync}
        isPending={login.isPending}
        error={error}
        passwordHelp={<LoginHelp isBootstrapHelpVisible={isHelpVisible} />}
      />
    </Stack>
  );
}
