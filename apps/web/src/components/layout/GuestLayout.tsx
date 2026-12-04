import { Box, Center, Flex, Stack, Text } from "@chakra-ui/react";
import { Trans } from "@lingui/react/macro";
import { Brand } from "@panteon/web/components/shared/Brand";
import { Outlet } from "@tanstack/react-router";

export function GuestLayout() {
  return (
    <Flex minH="100dvh" direction="column" position="relative" overflow="hidden">
      <Box
        aria-hidden="true"
        position="absolute"
        inset="0"
        pointerEvents="none"
        bgImage="radial-gradient(ellipse at 15% 15%, #f0eafa 0%, transparent 45%), radial-gradient(ellipse at 90% 85%, #fceef3 0%, transparent 40%)"
      />
      <Center as="main" flex="1" px="5" py={{ base: "8", md: "12" }} position="relative">
        <Stack width="full" maxW="420px" gap="7">
          <Center as="header" pointerEvents="none" userSelect="none">
            <Brand />
          </Center>
          <Box
            bg="app.surface"
            borderWidth="1px"
            borderColor="app.border"
            borderRadius="2xl"
            p={{ base: "6", md: "9" }}
            shadow="0 12px 40px -16px rgba(67, 38, 104, 0.18)"
          >
            <Outlet />
          </Box>
        </Stack>
      </Center>
      <Text
        as="footer"
        textAlign="center"
        fontSize="sm"
        color="app.muted"
        pb="7"
        px="5"
        position="relative"
        pointerEvents="none"
        userSelect="none"
      >
        <Trans>Your space to work with AI.</Trans>
      </Text>
    </Flex>
  );
}
