import { useContext } from "react";

import { AnnouncementContext } from "./AnnouncementContext";

export function useAnnouncement() {
  const context = useContext(AnnouncementContext);

  if (!context) {
    throw new Error(
      "useAnnouncement deve ser usado dentro de um AnnouncementProvider.",
    );
  }

  return context;
}
