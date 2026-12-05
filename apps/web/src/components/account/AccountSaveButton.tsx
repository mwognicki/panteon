import { Button, Icon, Kbd } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { useEffect, useState } from "react";
import { LuCheck } from "react-icons/lu";

interface IAccountSaveButtonProps {
  label: string;
  isDisabled: boolean;
  isPending: boolean;
}

export function AccountSaveButton({
  label,
  isDisabled,
  isPending,
}: Readonly<IAccountSaveButtonProps>) {
  const { t } = useLingui();
  const [isApple, setApple] = useState<boolean>();

  useEffect(() => {
    setApple(/Mac|iPhone|iPad|iPod/.test(navigator.platform));
  }, []);

  return (
    <Button
      type="submit"
      variant="outline"
      size="sm"
      aria-label={label}
      title={label}
      aria-keyshortcuts={
        isApple === undefined ? undefined : isApple ? "Meta+Enter" : "Control+Enter"
      }
      disabled={isDisabled}
      loading={isPending}
    >
      <Icon as={LuCheck} hideFrom={isApple === undefined ? undefined : "md"} />
      <Trans>Save</Trans>
      {isApple !== undefined && (
        <Kbd hideBelow="md" aria-label={isApple ? t`Command + Enter` : t`Ctrl + Enter`}>
          {isApple ? "⌘" : t`Ctrl`} ↵
        </Kbd>
      )}
    </Button>
  );
}
