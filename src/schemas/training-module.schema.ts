import { z } from "zod";

export const trainingModuleSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "O nome deve ter pelo menos 3 caracteres.")
    .max(150, "O nome deve ter no máximo 150 caracteres."),

  workloadHours: z
    .number({
      error: "Informe a carga horária.",
    })
    .int("A carga horária deve ser um número inteiro.")
    .min(1, "A carga horária deve ser no mínimo 1 hora."),

  competencies: z
    .array(
      z.object({
        value: z
          .string()
          .trim()
          .min(1, "Informe uma competência.")
          .max(300, "Cada competência deve ter no máximo 300 caracteres."),
      }),
    )
    .max(50, "Informe no máximo 50 competências."),
});

export type TrainingModuleFormData = z.infer<typeof trainingModuleSchema>;

export interface TrainingModuleFormPropsData {
  name: string;
  workloadHours: number;
  competencies: string[];
}
