import { createContext } from "react";

import type { DashboardContextData } from "./types";

export const DashboardContext = createContext<DashboardContextData | undefined>(
  undefined,
);
