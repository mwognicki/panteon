import { Center, HStack, Image, Text, VisuallyHidden } from "@chakra-ui/react";

export function Brand({
  compact = false,
  iconSlotSize = "11",
}: Readonly<{ compact?: boolean; iconSlotSize?: string }>) {
  return (
    <HStack gap="app.inlineGap">
      <Center boxSize={iconSlotSize} flexShrink="0">
        <Image src="/panteon-logo.jpg" alt="" boxSize="11" borderRadius="xl" />
      </Center>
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
