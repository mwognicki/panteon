import type { ButtonProps } from "@chakra-ui/react";

export interface ICountdownButtonProps extends ButtonProps {
  seconds?: number;
  onTimeout: () => void;
}
