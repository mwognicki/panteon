import {
  Alert,
  Avatar,
  Box,
  Button,
  DataList,
  Heading,
  HStack,
  Skeleton,
  Stack,
  Text,
} from "@chakra-ui/react";
import { Trans } from "@lingui/react/macro";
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
  const name = [profile.firstname, profile.lastname].filter(Boolean).join(" ");

  return (
    <Stack gap="app.sectionGap">
      <Stack gap="app.headingGap">
        <Heading as="h1" size="2xl" letterSpacing="tight">
          <Trans>Your account</Trans>
        </Heading>
        <Text color="app.muted">
          <Trans>Your personal details and account information.</Trans>
        </Text>
      </Stack>
      <Box
        bg="app.surface"
        borderWidth="1px"
        borderColor="app.border"
        borderRadius="2xl"
        p={{ base: "app.cardInsetCompact", md: "app.sectionGap" }}
      >
        <HStack gap="app.itemGap" mb="app.contentGap">
          <Avatar.Root colorPalette="purple" size="lg">
            <Avatar.Fallback name={name || profile.email} />
          </Avatar.Root>
          <Stack gap="app.compactGap" minW="0">
            <Heading as="h2" size="lg">
              {name || <Trans>Your profile</Trans>}
            </Heading>
            <Text color="app.muted" fontSize="sm" overflowWrap="anywhere">
              {profile.email}
            </Text>
          </Stack>
        </HStack>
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
