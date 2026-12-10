import { createContext } from "react";

import type { TrainingTracksImportContextData } from "./types";

export const TrainingTracksImportContext = createContext<
  TrainingTracksImportContextData | undefined
>(undefined);
