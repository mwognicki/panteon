import type { CreateToasterReturn } from "@chakra-ui/react";
import { createContext } from "react";

export const ToasterContext = createContext<CreateToasterReturn | undefined>(undefined);
