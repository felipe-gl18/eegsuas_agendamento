import { useContext } from "react";

import { UnityContext } from "./UnityContext";

export function useUnity() {
  const context = useContext(UnityContext);

  if (!context) {
    throw new Error("useUnity deve ser usado dentro de um UnityProvider.");
  }

  return context;
}
