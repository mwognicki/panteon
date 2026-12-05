import type { KeyboardEvent } from "react";

export function handleFormSubmitShortcut(event: KeyboardEvent<HTMLFormElement>) {
  if (
    event.key !== "Enter" ||
    (!event.metaKey && !event.ctrlKey) ||
    event.altKey ||
    event.shiftKey ||
    event.repeat ||
    event.nativeEvent.isComposing
  )
    return;

  event.preventDefault();
  const submitter = event.currentTarget.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (submitter && !submitter.disabled) event.currentTarget.requestSubmit(submitter);
}
