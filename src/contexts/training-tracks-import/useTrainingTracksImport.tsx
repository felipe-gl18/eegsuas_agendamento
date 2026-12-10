import { useContext } from "react";

import { TrainingTracksImportContext } from "./TrainingTracksImportContext";

export function useTrainingTracksImport() {
  const context = useContext(TrainingTracksImportContext);

  if (!context) {
    throw new Error(
      "useTrainingTracksImport deve ser usado dentro de um TrainingTracksImportProvider.",
    );
  }

  return context;
}
