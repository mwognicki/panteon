import { Alert, Box, Button, DataList, Heading, Skeleton, Stack, Text } from "@chakra-ui/react";
import { Trans } from "@lingui/react/macro";
import { AccountHeading } from "@panteon/web/components/account/AccountHeading";
import { useCurrentUser } from "@panteon/web/hooks/use-current-user";
import { LuRefreshCw } from "react-icons/lu";

export function AccountView() {
  const user = useCurrentUser();

  function retry() {
    void user.refetch();
  }

  if (user.isPending) return <Skeleton height="64" borderRadius="2xl" />;
  if (user.isError)
    return (
      <Alert.Root status="error" borderRadius="xl">
        <Alert.Indicator />
        <Alert.Content>
          <Trans>We couldn’t load your account. Please try again.</Trans>
        </Alert.Content>
        <Button variant="outline" size="sm" onClick={retry}>
          <LuRefreshCw />
          <Trans>Retry</Trans>
        </Button>
      </Alert.Root>
    );

  const profile = user.data.me;

  return (
    <Stack gap="app.sectionGap">
      <AccountHeading profile={profile} />
      <Box
        bg="app.surface"
        borderWidth="1px"
        borderColor="app.border"
        borderRadius="2xl"
        p={{ base: "app.cardInsetCompact", md: "app.sectionGap" }}
      >
        <Heading as="h2" size="md" mb="app.contentGap">
          <Trans>Basic information</Trans>
        </Heading>
        <DataList.Root orientation="horizontal" gap="app.controlGap">
          <DataList.Item flexDirection={{ base: "column", sm: "row" }} alignItems="flex-start">
            <DataList.ItemLabel>
              <Trans>First name</Trans>
            </DataList.ItemLabel>
            <DataList.ItemValue>
              {profile.firstname || (
                <Text color="app.muted">
                  <Trans>Not set</Trans>
                </Text>
              )}
            </DataList.ItemValue>
          </DataList.Item>
          <DataList.Item flexDirection={{ base: "column", sm: "row" }} alignItems="flex-start">
            <DataList.ItemLabel>
              <Trans>Last name</Trans>
            </DataList.ItemLabel>
            <DataList.ItemValue>
              {profile.lastname || (
                <Text color="app.muted">
                  <Trans>Not set</Trans>
                </Text>
              )}
            </DataList.ItemValue>
          </DataList.Item>
          <DataList.Item flexDirection={{ base: "column", sm: "row" }} alignItems="flex-start">
            <DataList.ItemLabel>
              <Trans>Email address</Trans>
            </DataList.ItemLabel>
            <DataList.ItemValue overflowWrap="anywhere">{profile.email}</DataList.ItemValue>
          </DataList.Item>
        </DataList.Root>
      </Box>
    </Stack>
  );
}
