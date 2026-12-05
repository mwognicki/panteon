import { Box, Progress } from "@chakra-ui/react";
import { useLingui } from "@lingui/react/macro";
import { getPasswordStrength } from "@panteon/web/lib/password-strength";
import type { IPasswordFieldProps } from "@panteon/web/types/account";
import { useMemo } from "react";

export function PasswordStrengthMeter({ value }: Readonly<Pick<IPasswordFieldProps, "value">>) {
  const { t } = useLingui();
  const { score, color, isValid, percentage } = useMemo(() => getPasswordStrength(value), [value]);
  if (!value) return null;
  const labels = [t`Very weak`, t`Weak`, t`Fair`, t`Strong`, t`Very strong`];

  return (
    <Progress.Root
      value={percentage}
      size="sm"
      colorPalette={color}
      width="full"
      variant="outline"
      aria-label={t`Password strength`}
      aria-valuetext={!isValid && score >= 3 ? t`Password requirements not met.` : labels[score]}
    >
      <Progress.Track h="app.passwordStrengthTrack">
        <Progress.Range />
        {[25, 50, 75].map((step) => (
          <Box
            key={step}
            aria-hidden="true"
            position="absolute"
            top="0"
            bottom="0"
            left={`${step}%`}
            w="1px"
            bg="app.surface/65"
            pointerEvents="none"
          />
        ))}
      </Progress.Track>
    </Progress.Root>
  );
}
