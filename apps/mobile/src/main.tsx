import { ChakraProvider } from "@chakra-ui/react";
import { getRouter } from "@panteon/mobile/router";
import { system } from "@panteon/mobile/theme";
import { RouterProvider } from "@tanstack/react-router";
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";

function Root() {
  const [router] = useState(() => getRouter());

  return (
    <ChakraProvider value={system}>
      <RouterProvider router={router} />
    </ChakraProvider>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
