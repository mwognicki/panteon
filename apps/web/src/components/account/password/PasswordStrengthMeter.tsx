import { Box, Progress } from "@chakra-ui/react";
import { useLingui } from "@lingui/react/macro";
import type { IPasswordFieldProps } from "@panteon/web/types/account";
import { useMemo } from "react";
import zxcvbn from "zxcvbn";

export function PasswordStrengthMeter({ value }: Readonly<Pick<IPasswordFieldProps, "value">>) {
  const { t } = useLingui();
  const score = useMemo(() => (value ? zxcvbn(value).score : 0), [value]);
  if (!value) return null;
  const color = score === 0 ? "red" : score === 1 ? "orange" : score === 2 ? "yellow" : "green";
  const labels = [t`Very weak`, t`Weak`, t`Fair`, t`Strong`, t`Very strong`];

  return (
    <Progress.Root
      value={(score / 4) * 100}
      size="sm"
      colorPalette={color}
      width="full"
      variant="outline"
      aria-label={t`Password strength`}
      aria-valuetext={labels[score]}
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
