import { createContext } from "react";

import type { UniversityContextData } from "./types";

export const UniversityContext = createContext<
  UniversityContextData | undefined
>(undefined);
