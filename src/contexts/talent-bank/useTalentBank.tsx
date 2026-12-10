import { useContext } from "react";

import { TalentBankContext } from "./TalentBankContext";

export function useTalentBank() {
  const context = useContext(TalentBankContext);

  if (!context) {
    throw new Error(
      "useTalentBank deve ser usado dentro de TalentBankProvider.",
    );
  }

  return context;
}
