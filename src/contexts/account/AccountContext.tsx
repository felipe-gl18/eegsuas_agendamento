import { createContext } from "react";

import type { AccountContextData } from "./types";

export const AccountContext = createContext<AccountContextData | undefined>(
  undefined,
);
