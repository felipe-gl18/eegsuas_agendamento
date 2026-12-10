import { useState } from "react";
import { Loader2Icon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";

import { useTalentBank } from "../../contexts/talent-bank/useTalentBank";
import type {
  TalentExperience,
  TalentExperienceInput,
} from "../../contexts/talent-bank/types";

import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";

import ErrorAlert from "./ErrorAlert";
import FormField from "./FormField";
import {
  TEXTAREA_CLASSNAME,
  formatPeriod,
  toDateInput,
} from "./talentBankUtils";

// --------------------------------------------------------------------------
// Formulário (criação e edição)
// --------------------------------------------------------------------------

interface ExperienceFormProps {
  experience?: TalentExperience;
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (input: TalentExperienceInput) => Promise<void>;
}

function ExperienceForm({
  experience,
  isSaving,
  onCancel,
  onSubmit,
}: ExperienceFormProps) {
  const [company, setCompany] = useState(experience?.company ?? "");
  const [role, setRole] = useState(experience?.role ?? "");
  const [description, setDescription] = useState(experience?.description ?? "");
  const [startDate, setStartDate] = useState(
    toDateInput(experience?.startDate ?? null),
  );
  const [endDate, setEndDate] = useState(
    toDateInput(experience?.endDate ?? null),
  );
  const [isCurrent, setIsCurrent] = useState(
    experience ? experience.endDate === null : false,
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    if (!company.trim()) return setValidationError("Informe a empresa.");
    if (!role.trim()) return setValidationError("Informe o cargo.");
    if (!startDate) return setValidationError("Informe a data de início.");

    if (!isCurrent) {
      if (!endDate) {
        return setValidationError(
          "Informe a data de término ou marque como trabalho atual.",
        );
      }
      if (endDate < startDate) {
        return setValidationError(
          "A data de término não pode ser anterior à de início.",
        );
      }
    }

    setValidationError(null);

    await onSubmit({
      company: company.trim(),
      role: role.trim(),
      description: description.trim(),
      startDate,
      endDate: isCurrent ? null : endDate,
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
        <FormField label="Empresa / instituição" htmlFor="exp-company">
          <Input
            id="exp-company"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
            maxLength={150}
            disabled={isSaving}
          />
        </FormField>

        <FormField label="Cargo" htmlFor="exp-role">
          <Input
            id="exp-role"
            value={role}
            onChange={(event) => setRole(event.target.value)}
            maxLength={150}
            disabled={isSaving}
          />
        </FormField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Início" htmlFor="exp-start">
          <Input
            id="exp-start"
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            disabled={isSaving}
          />
        </FormField>

        <FormField label="Término" htmlFor="exp-end">
          <Input
            id="exp-end"
            type="date"
            value={isCurrent ? "" : endDate}
            onChange={(event) => setEndDate(event.target.value)}
            disabled={isSaving || isCurrent}
          />
        </FormField>
      </div>

      <label className="flex items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={isCurrent}
          onChange={(event) => setIsCurrent(event.target.checked)}
          disabled={isSaving}
          className="size-4"
        />
        Trabalho atual
      </label>

      <FormField label="Descrição" htmlFor="exp-description">
        <textarea
          id="exp-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={3000}
          disabled={isSaving}
          className={TEXTAREA_CLASSNAME}
        />
      </FormField>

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
          {experience ? "Salvar" : "Adicionar"}
        </Button>
      </div>
    </form>
  );
}

// --------------------------------------------------------------------------
// Lista
// --------------------------------------------------------------------------

export default function ExperiencesEditor({
  experiences,
}: {
  experiences: TalentExperience[];
}) {
  const { addExperience, updateExperience, removeExperience, isSaving, error } =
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
          Adicionar experiência
        </Button>
      )}

      {editing === "new" && (
        <ExperienceForm
          isSaving={isSaving}
          onCancel={() => setEditing(null)}
          onSubmit={async (input) => {
            if (await addExperience(input)) setEditing(null);
          }}
        />
      )}

      {experiences.length === 0 && editing !== "new" && (
        <p className="text-sm text-muted-foreground">
          Nenhuma experiência cadastrada.
        </p>
      )}

      <ul className="space-y-3">
        {experiences.map((experience) =>
          editing === experience.id ? (
            <li key={experience.id}>
              <ExperienceForm
                experience={experience}
                isSaving={isSaving}
                onCancel={() => setEditing(null)}
                onSubmit={async (input) => {
                  if (await updateExperience(experience.id, input)) {
                    setEditing(null);
                  }
                }}
              />
            </li>
          ) : (
            <li
              key={experience.id}
              className="flex items-start justify-between gap-3 rounded-lg border p-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {experience.role}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {experience.company}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatPeriod(experience.startDate, experience.endDate)}
                </p>
                {experience.description && (
                  <p className="mt-2 whitespace-pre-line text-sm">
                    {experience.description}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  title="Editar experiência"
                  disabled={isSaving || editing !== null}
                  onClick={() => setEditing(experience.id)}
                >
                  <PencilIcon className="size-4" />
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  title="Remover experiência"
                  disabled={isSaving}
                  onClick={() => removeExperience(experience.id)}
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
