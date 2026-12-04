import { HStack, Image, Text, VisuallyHidden } from "@chakra-ui/react";

export function Brand({ compact = false }: Readonly<{ compact?: boolean }>) {
  return (
    <HStack gap="app.inlineGap">
      <Image src="/panteon-logo.jpg" alt="" boxSize="11" borderRadius="xl" />
      {compact ? (
        <VisuallyHidden>Panteon</VisuallyHidden>
      ) : (
        <Text fontSize="xl" fontWeight="bold" letterSpacing="tight">
          Panteon
        </Text>
      )}
    </HStack>
  );
}
