import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircleIcon, Loader2Icon } from "lucide-react";

import {
  formationSchema,
  type FormationFormData,
} from "../../schemas/formation.schema";

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "../../components/ui/field";

import { Alert, AlertDescription } from "../../components/ui/alert";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Button } from "../../components/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";

export interface FormationAxis {
  id: string;
  name: string;
}

export interface FormationFormProps {
  defaultValues?: FormationFormData;
  axes: FormationAxis[];
  isSubmitting: boolean;
  error?: string | null;
  submitLabel?: string;
  onSubmit: (data: FormationFormData) => Promise<void>;
  onCancel: () => void;
}

export default function TrainingTrackForm({
  defaultValues,
  axes,
  isSubmitting,
  error,
  submitLabel = "Cadastrar formação",
  onSubmit,
  onCancel,
}: FormationFormProps) {
  const form = useForm<FormationFormData>({
    resolver: zodResolver(formationSchema),
    defaultValues: defaultValues ?? {
      axisId: "",
      name: "",
      description: "",
      workloadHours: 1,
    },
  });

  async function handleSubmit(data: FormationFormData) {
    await onSubmit({
      axisId: data.axisId,
      name: data.name.trim(),
      description: data.description.trim(),
      workloadHours: Number(data.workloadHours),
    });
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

        {/* Eixo de formação */}
        <Controller
          name="axisId"
          control={form.control}
          render={({ field, fieldState }) => {
            const selectedAxis = axes.find((axis) => axis.id === field.value);

            return (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="formation-axis">
                  Eixo de formação
                </FieldLabel>

                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={isSubmitting || axes.length === 0}
                >
                  <SelectTrigger
                    id="formation-axis"
                    aria-invalid={fieldState.invalid}
                  >
                    <SelectValue placeholder="Selecione um eixo de formação">
                      {selectedAxis?.name}
                    </SelectValue>
                  </SelectTrigger>

                  <SelectContent>
                    {axes.map((axis) => (
                      <SelectItem key={axis.id} value={axis.id}>
                        {axis.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {axes.length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    Nenhum eixo de formação disponível.
                  </p>
                )}

                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            );
          }}
        />

        {/* Nome */}
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="formation-name">Nome da formação</FieldLabel>

              <Input
                {...field}
                id="formation-name"
                placeholder="Ex.: Capacitação em Gestão do SUAS"
                maxLength={150}
                aria-invalid={fieldState.invalid}
                disabled={isSubmitting}
              />

              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Descrição */}
        <Controller
          name="description"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="formation-description">Descrição</FieldLabel>

              <Textarea
                {...field}
                id="formation-description"
                placeholder="Descreva os objetivos e conteúdos da formação..."
                className="min-h-32 resize-y"
                maxLength={2000}
                aria-invalid={fieldState.invalid}
                disabled={isSubmitting}
              />

              <div className="flex justify-end">
                <span className="text-xs text-muted-foreground">
                  {field.value.length}/2000
                </span>
              </div>

              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Carga horária */}
        <Controller
          name="workloadHours"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="formation-workload">
                Carga horária (horas)
              </FieldLabel>

              <Input
                id="formation-workload"
                type="number"
                min={1}
                max={5000}
                step={1}
                placeholder="Ex.: 40"
                value={field.value}
                onChange={(event) => {
                  const value = event.target.value;

                  field.onChange(value === "" ? 0 : Number(value));
                }}
                onBlur={field.onBlur}
                name={field.name}
                ref={field.ref}
                aria-invalid={fieldState.invalid}
                disabled={isSubmitting}
              />

              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>

      {/* Botões */}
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
          disabled={isSubmitting || axes.length === 0}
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
