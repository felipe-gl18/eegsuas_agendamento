import { createContext } from "react";

import type { UnityContextData } from "./types";

export const UnityContext = createContext<UnityContextData | undefined>(
  undefined,
);
