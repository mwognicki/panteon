import type { ButtonProps } from "@chakra-ui/react";
import { Button } from "@chakra-ui/react";
import { Trans } from "@lingui/react/macro";
import { useCountryFormatting } from "@panteon/web/hooks/localization/use-country-formatting";
import type { MouseEvent } from "react";
import { useEffect, useRef, useState } from "react";

export interface ICountdownButtonProps extends ButtonProps {
  seconds?: number;
  onTimeout: () => void;
}

export function CountdownButton({
  seconds = 5,
  onTimeout,
  onClick,
  children,
  ...props
}: Readonly<ICountdownButtonProps>) {
  const [remainingSeconds, setSecondsRemaining] = useState(seconds);
  const secondsRemaining = useCountryFormatting().number(remainingSeconds);
  const timeoutCallback = useRef(onTimeout);
  const stopCountdown = useRef<() => void>(() => undefined);

  useEffect(() => {
    timeoutCallback.current = onTimeout;
  }, [onTimeout]);

  useEffect(() => {
    setSecondsRemaining(seconds);
    const deadline = Date.now() + seconds * 1000;
    const interval = setInterval(() => {
      setSecondsRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    }, 1000);
    const timeout = setTimeout(() => {
      clearInterval(interval);
      setSecondsRemaining(0);
      timeoutCallback.current();
    }, seconds * 1000);

    function stop() {
      clearInterval(interval);
      clearTimeout(timeout);
    }

    stopCountdown.current = stop;
    return stop;
  }, [seconds]);

  function click(event: MouseEvent<HTMLButtonElement>) {
    stopCountdown.current();
    onClick?.(event);
  }

  return (
    <Button type="button" {...props} onClick={click}>
      {children}
      <span>
        <Trans>({secondsRemaining})</Trans>
      </span>
    </Button>
  );
}
