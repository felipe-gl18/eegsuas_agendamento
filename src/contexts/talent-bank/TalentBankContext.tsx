import { createContext } from "react";

import type { TalentBankContextData } from "./types";

export const TalentBankContext = createContext<TalentBankContextData | null>(
  null,
);
