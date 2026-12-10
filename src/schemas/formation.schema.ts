import { z } from "zod";

export const formationSchema = z.object({
  axisId: z.string().uuid("Selecione um eixo de formação válido."),

  name: z
    .string()
    .trim()
    .min(3, "O nome deve ter pelo menos 3 caracteres.")
    .max(150, "O nome deve ter no máximo 150 caracteres."),

  description: z
    .string()
    .trim()
    .min(10, "A descrição deve ter pelo menos 10 caracteres.")
    .max(2000, "A descrição deve ter no máximo 2000 caracteres."),

  workloadHours: z
    .number({
      error: "A carga horária deve ser um número inteiro.",
    })
    .int("A carga horária deve ser um número inteiro.")
    .min(1, "A carga horária deve ser de pelo menos 1 hora.")
    .max(5000, "A carga horária deve ser de no máximo 5000 horas."),
});

export type FormationFormData = z.infer<typeof formationSchema>;
