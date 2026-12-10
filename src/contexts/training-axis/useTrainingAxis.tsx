import { useContext } from "react";

import { TrainingAxisContext } from "./TrainingAxisContext";

export function useTrainingAxis() {
  const context = useContext(TrainingAxisContext);

  if (!context) {
    throw new Error(
      "useTrainingAxis deve ser utilizado dentro de um TrainingAxisProvider.",
    );
  }

  return context;
}
