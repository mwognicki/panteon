import { Button, Text } from "@chakra-ui/react";
import { Trans } from "@lingui/react/macro";
import type { IAccountSaveButtonProps } from "@panteon/web/types/account";
import { LuCheck } from "react-icons/lu";

export function AccountSaveButton({
  label,
  isDisabled,
  isPending,
}: Readonly<IAccountSaveButtonProps>) {
  return (
    <Button
      type="submit"
      variant="outline"
      size="sm"
      layerStyle="accountSave"
      aria-label={label}
      title={label}
      disabled={isDisabled}
      loading={isPending}
    >
      <LuCheck />
      <Text as="span" hideFrom="md">
        <Trans>Save</Trans>
      </Text>
    </Button>
  );
}
