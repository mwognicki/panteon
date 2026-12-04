import { Box, Heading, Stack, Text } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { LoginForm } from "@panteon/web/components/login/LoginForm";
import { LoginHelp } from "@panteon/web/components/login/LoginHelp";
import type { TLoginWithPasswordMutationVariables } from "@panteon/web/generated/graphql";
import { useLogin } from "@panteon/web/hooks/use-authentication";
import { useLoginHelp } from "@panteon/web/hooks/use-login-help";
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

  async function submit(input: TLoginWithPasswordMutationVariables["input"]) {
    try {
      await login.mutateAsync(input);
    } catch {
      // The mutation state displays the error and the form keeps entered values.
    }
  }

  return (
    <Stack gap="7">
      <Stack textAlign="center" gap="3">
        <Heading as="h1" size="3xl" letterSpacing="tight">
          <Trans>Welcome back</Trans>
        </Heading>
        <Text color="app.muted">
          <Trans>Sign in to your Panteon workspace.</Trans>
        </Text>
      </Stack>
      <Box
        bg="app.surface"
        borderWidth="1px"
        borderColor="app.border"
        borderRadius="2xl"
        p={{ base: "6", md: "9" }}
        shadow="0 12px 40px -16px rgba(67, 38, 104, 0.18)"
      >
        <LoginForm onSubmit={submit} isPending={login.isPending} error={error} />
      </Box>
      {isHelpVisible && <LoginHelp />}
    </Stack>
  );
}
