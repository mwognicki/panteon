import { Center, HStack, Image, Text, VisuallyHidden } from "@chakra-ui/react";

export function Brand({
  compact = false,
  iconSlotSize = "11",
}: Readonly<{ compact?: boolean; iconSlotSize?: string }>) {
  return (
    <HStack gap="app.inlineGap" userSelect="none">
      <Center boxSize={iconSlotSize} flexShrink="0" layerStyle="logoFrame">
        <Image src="/panteon-logo.png" alt="" boxSize="full" objectFit="contain" draggable={false} />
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
