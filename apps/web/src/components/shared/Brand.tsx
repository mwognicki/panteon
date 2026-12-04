import { HStack, Image, Text } from "@chakra-ui/react";

export function Brand() {
  return (
    <HStack gap="app.inlineGap">
      <Image src="/panteon-logo.jpg" alt="" boxSize="11" borderRadius="xl" />
      <Text fontSize="xl" fontWeight="700" letterSpacing="tight">
        Panteon
      </Text>
    </HStack>
  );
}
