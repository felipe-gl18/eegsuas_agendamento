import { createContext } from "react";

import type { AnnouncementContextValue } from "./types";

export const AnnouncementContext = createContext<
  AnnouncementContextValue | undefined
>(undefined);
