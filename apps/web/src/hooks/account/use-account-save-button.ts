import { useEffect, useState } from "react";

export function useAccountSaveButton() {
  const [isApple, setApple] = useState<boolean>();

  useEffect(() => {
    setApple(/Mac|iPhone|iPad|iPod/.test(navigator.platform));
  }, []);

  return isApple;
}
