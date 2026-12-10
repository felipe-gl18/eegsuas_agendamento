import { createContext } from "react";

import type { TrainingAxisContextData } from "./types";

export const TrainingAxisContext = createContext<
  TrainingAxisContextData | undefined
>(undefined);
