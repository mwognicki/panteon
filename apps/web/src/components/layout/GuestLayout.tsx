import { Box, Center, Flex, HStack, IconButton, Stack, Text } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { Brand } from "@panteon/web/components/shared/Brand";
import { Outlet } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { FaGithub } from "react-icons/fa6";
import { LuBookOpen } from "react-icons/lu";

export function GuestLayout({
  children,
  transparent = false,
}: Readonly<{ children?: ReactNode; transparent?: boolean }>) {
  const { t } = useLingui();
  const githubLabel = t`GitHub repository`;
  const documentationLabel = t`Documentation`;
  const content = children ?? <Outlet />;

  return (
    <Flex minH="100dvh" direction="column" position="relative" overflow="hidden">
      <Box
        aria-hidden="true"
        position="absolute"
        inset="0"
        pointerEvents="none"
        bgImage="radial-gradient(ellipse at 15% 15%, #ededee 0%, transparent 45%), radial-gradient(ellipse at 90% 85%, #f3f2f1 0%, transparent 40%)"
      />
      <Center
        as="main"
        flex="1"
        px="app.pageGutter"
        py={{ base: "app.pageBlockCompact", md: "app.pageBlock" }}
        position="relative"
      >
        <Stack width="full" maxW="420px" gap="app.contentGap">
          <Center as="header" pointerEvents="none" userSelect="none">
            <Brand />
          </Center>
          <Box
            bg={transparent ? "transparent" : "app.surface"}
            borderWidth={transparent ? "0" : "1px"}
            borderColor="app.border"
            borderRadius="2xl"
            p={transparent ? "0" : { base: "app.cardInsetCompact", md: "app.cardInset" }}
            pt={transparent ? "0" : { base: "app.cardTopInsetCompact", md: "app.cardTopInset" }}
            shadow={transparent ? "none" : "surface"}
          >
            {content}
          </Box>
        </Stack>
      </Center>
      <Stack
        as="footer"
        align="center"
        gap="app.headingGap"
        pb="app.contentGap"
        px="app.pageGutter"
        position="relative"
      >
        <HStack gap="app.headingGap">
          <IconButton
            asChild
            size="sm"
            variant="plain"
            layerStyle="footerIcon"
            aria-label={githubLabel}
            title={githubLabel}
          >
            <a
              href="https://github.com/mwognicki/panteon"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FaGithub />
            </a>
          </IconButton>
          <IconButton
            asChild
            size="sm"
            variant="plain"
            layerStyle="footerIcon"
            aria-label={documentationLabel}
            title={documentationLabel}
          >
            <a
              href="https://mwognicki.github.io/panteon/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <LuBookOpen />
            </a>
          </IconButton>
        </HStack>
        <Text
          textAlign="center"
          fontSize="sm"
          color="app.muted"
          pointerEvents="none"
          userSelect="none"
        >
          <Trans>Your space to work with AI.</Trans>
        </Text>
      </Stack>
    </Flex>
  );
}
