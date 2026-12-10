import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircleIcon,
  Loader2Icon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";

import {
  trainingModuleSchema,
  type TrainingModuleFormData,
  type TrainingModuleFormPropsData,
} from "../../schemas/training-module.schema";

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "../../components/ui/field";

import { Alert, AlertDescription } from "../../components/ui/alert";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";

export interface TrainingModuleFormProps {
  defaultValues?: TrainingModuleFormPropsData;
  isSubmitting: boolean;
  error?: string | null;
  submitLabel?: string;
  onSubmit: (data: TrainingModuleFormPropsData) => Promise<void>;
  onCancel: () => void;
}

export default function TrainingModuleForm({
  defaultValues,
  isSubmitting,
  error,
  submitLabel = "Salvar módulo",
  onSubmit,
  onCancel,
}: TrainingModuleFormProps) {
  const form = useForm<TrainingModuleFormData>({
    resolver: zodResolver(trainingModuleSchema),
    defaultValues: {
      name: defaultValues?.name ?? "",
      workloadHours: defaultValues?.workloadHours ?? 1,
      competencies:
        defaultValues?.competencies.map((value) => ({ value })) ?? [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "competencies",
  });

  async function handleSubmit(data: TrainingModuleFormData) {
    await onSubmit({
      name: data.name.trim(),
      workloadHours: Number(data.workloadHours),
      competencies: data.competencies
        .map((item) => item.value.trim())
        .filter(Boolean),
    });
  }

  function addCompetency() {
    if (fields.length >= 50) return;
    append({ value: "" });
  }

  return (
    <form
      onSubmit={form.handleSubmit(handleSubmit)}
      noValidate
      className="space-y-5"
    >
      <FieldGroup>
        {error && (
          <Alert variant="destructive" role="alert">
            <AlertCircleIcon />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="module-name">Nome do módulo</FieldLabel>

              <Input
                {...field}
                id="module-name"
                placeholder="Ex.: Fundamentos da Assistência Social"
                maxLength={150}
                disabled={isSubmitting}
                aria-invalid={fieldState.invalid}
              />

              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="workloadHours"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="module-workload">
                Carga horária (horas)
              </FieldLabel>

              <Input
                id="module-workload"
                type="number"
                min={1}
                step={1}
                placeholder="Ex.: 20"
                value={field.value ?? ""}
                onChange={(event) => {
                  const value = event.target.value;
                  field.onChange(value === "" ? undefined : Number(value));
                }}
                onBlur={field.onBlur}
                name={field.name}
                ref={field.ref}
                disabled={isSubmitting}
                aria-invalid={fieldState.invalid}
              />

              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <FieldLabel>Competências</FieldLabel>
              <p className="mt-1 text-xs text-muted-foreground">
                Informe as competências desenvolvidas neste módulo.
              </p>
            </div>

            <span className="text-xs text-muted-foreground">
              {fields.length}/50
            </span>
          </div>

          <div className="space-y-3">
            {fields.map((item, index) => (
              <div key={item.id} className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <Controller
                    name={`competencies.${index}.value`}
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <Input
                          {...field}
                          placeholder={`Competência ${index + 1}`}
                          maxLength={300}
                          aria-label={`Competência ${index + 1}`}
                          disabled={isSubmitting}
                          aria-invalid={fieldState.invalid}
                        />

                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label={`Remover competência ${index + 1}`}
                  title="Remover competência"
                  className="shrink-0 text-destructive hover:bg-destructive/10"
                  onClick={() => remove(index)}
                  disabled={isSubmitting}
                >
                  <Trash2Icon className="size-4" />
                </Button>
              </div>
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={addCompetency}
            disabled={isSubmitting || fields.length >= 50}
          >
            <PlusIcon className="mr-2 size-4" />
            Adicionar competência
          </Button>

          {fields.length === 0 && (
            <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
              Nenhuma competência adicionada.
            </p>
          )}
        </div>
      </FieldGroup>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancelar
        </Button>

        <Button
          type="submit"
          className="bg-[#3B82F6] text-white hover:bg-[#2563EB]"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2Icon className="animate-spin" />
              Salvando...
            </>
          ) : (
            submitLabel
          )}
        </Button>
      </div>
    </form>
  );
}
