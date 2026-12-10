import { useState } from "react";
import { Loader2Icon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";

import { useTalentBank } from "../../contexts/talent-bank/useTalentBank";
import type {
  TalentEducation,
  TalentEducationInput,
} from "../../contexts/talent-bank/types";

import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";

import ErrorAlert from "./ErrorAlert";
import FormField from "./FormField";
import { formatPeriod, toDateInput } from "./talentBankUtils";

// --------------------------------------------------------------------------
// Formulário (criação e edição)
// --------------------------------------------------------------------------

interface EducationFormProps {
  education?: TalentEducation;
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (input: TalentEducationInput) => Promise<void>;
}

function EducationForm({
  education,
  isSaving,
  onCancel,
  onSubmit,
}: EducationFormProps) {
  const [institution, setInstitution] = useState(education?.institution ?? "");
  const [course, setCourse] = useState(education?.course ?? "");
  const [degree, setDegree] = useState(education?.degree ?? "");
  const [startDate, setStartDate] = useState(
    toDateInput(education?.startDate ?? null),
  );
  const [endDate, setEndDate] = useState(
    toDateInput(education?.endDate ?? null),
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    if (!institution.trim())
      return setValidationError("Informe a instituição.");
    if (!course.trim()) return setValidationError("Informe o curso.");

    if (startDate && endDate && endDate < startDate) {
      return setValidationError(
        "A data de término não pode ser anterior à de início.",
      );
    }

    setValidationError(null);

    await onSubmit({
      institution: institution.trim(),
      course: course.trim(),
      degree: degree.trim(),
      startDate: startDate || null,
      endDate: endDate || null,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-lg border bg-muted/30 p-4"
    >
      <ErrorAlert message={validationError} />

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Instituição" htmlFor="edu-institution">
          <Input
            id="edu-institution"
            value={institution}
            onChange={(event) => setInstitution(event.target.value)}
            maxLength={150}
            disabled={isSaving}
          />
        </FormField>

        <FormField label="Curso" htmlFor="edu-course">
          <Input
            id="edu-course"
            value={course}
            onChange={(event) => setCourse(event.target.value)}
            maxLength={150}
            disabled={isSaving}
          />
        </FormField>
      </div>

      <FormField label="Grau" htmlFor="edu-degree">
        <Input
          id="edu-degree"
          value={degree}
          onChange={(event) => setDegree(event.target.value)}
          placeholder="Ex: Graduação, Especialização, Mestrado"
          maxLength={100}
          disabled={isSaving}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Início" htmlFor="edu-start">
          <Input
            id="edu-start"
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            disabled={isSaving}
          />
        </FormField>

        <FormField
          label="Término (deixe vazio se em andamento)"
          htmlFor="edu-end"
        >
          <Input
            id="edu-end"
            type="date"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            disabled={isSaving}
          />
        </FormField>
      </div>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={isSaving}
          onClick={onCancel}
        >
          Cancelar
        </Button>

        <Button type="submit" disabled={isSaving}>
          {isSaving && <Loader2Icon className="animate-spin" />}
          {education ? "Salvar" : "Adicionar"}
        </Button>
      </div>
    </form>
  );
}

// --------------------------------------------------------------------------
// Lista
// --------------------------------------------------------------------------

export default function EducationsEditor({
  educations,
}: {
  educations: TalentEducation[];
}) {
  const { addEducation, updateEducation, removeEducation, isSaving, error } =
    useTalentBank();

  // "new" = formulário de criação; um id = editando aquele item.
  const [editing, setEditing] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <ErrorAlert message={error} />

      {editing === null && (
        <Button
          type="button"
          variant="outline"
          onClick={() => setEditing("new")}
        >
          <PlusIcon />
          Adicionar formação
        </Button>
      )}

      {editing === "new" && (
        <EducationForm
          isSaving={isSaving}
          onCancel={() => setEditing(null)}
          onSubmit={async (input) => {
            if (await addEducation(input)) setEditing(null);
          }}
        />
      )}

      {educations.length === 0 && editing !== "new" && (
        <p className="text-sm text-muted-foreground">
          Nenhuma formação cadastrada.
        </p>
      )}

      <ul className="space-y-3">
        {educations.map((education) =>
          editing === education.id ? (
            <li key={education.id}>
              <EducationForm
                education={education}
                isSaving={isSaving}
                onCancel={() => setEditing(null)}
                onSubmit={async (input) => {
                  if (await updateEducation(education.id, input)) {
                    setEditing(null);
                  }
                }}
              />
            </li>
          ) : (
            <li
              key={education.id}
              className="flex items-start justify-between gap-3 rounded-lg border p-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {education.course}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {education.institution}
                  {education.degree ? ` · ${education.degree}` : ""}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatPeriod(
                    education.startDate,
                    education.endDate,
                    "Em andamento",
                  )}
                </p>
              </div>

              <div className="flex shrink-0 gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  title="Editar formação"
                  disabled={isSaving || editing !== null}
                  onClick={() => setEditing(education.id)}
                >
                  <PencilIcon className="size-4" />
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  title="Remover formação"
                  disabled={isSaving}
                  onClick={() => removeEducation(education.id)}
                >
                  <Trash2Icon className="size-4" />
                </Button>
              </div>
            </li>
          ),
        )}
      </ul>
    </div>
  );
}
