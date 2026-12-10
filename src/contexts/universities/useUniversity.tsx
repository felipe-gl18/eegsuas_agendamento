import { useContext } from "react";

import { UniversityContext } from "./UniversityContext";

export function useUniversity() {
  const context = useContext(UniversityContext);

  if (!context) {
    throw new Error(
      "useUniversity deve ser usado dentro de um UniversityProvider.",
    );
  }

  return context;
}
