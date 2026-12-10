import { useState } from "react";
import { Loader2Icon } from "lucide-react";

import { useTalentBank } from "../../contexts/talent-bank/useTalentBank";
import type {
  TalentProfile,
  TalentProfileInput,
  TalentStatus,
  WorkModality,
} from "../../contexts/talent-bank/types";

import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";

import ErrorAlert from "./ErrorAlert";
import FormField from "./FormField";
import {
  MODALITY_LABELS,
  SELECT_CLASSNAME,
  STATUS_LABELS,
  TEXTAREA_CLASSNAME,
  isValidUrl,
} from "./talentBankUtils";

interface ProfileFormProps {
  // null = criando o perfil; preenchido = editando.
  profile: TalentProfile | null;
  onSaved?: () => void;
}

interface FormState {
  headline: string;
  bio: string;
  city: string;
  state: string;
  phone: string;
  linkedinUrl: string;
  lattesUrl: string;
  portfolioUrl: string;
  status: TalentStatus;
  workModality: WorkModality | "";
  availableForRelocation: boolean;
  isPublic: boolean;
}

function toFormState(profile: TalentProfile | null): FormState {
  return {
    headline: profile?.headline ?? "",
    bio: profile?.bio ?? "",
    city: profile?.city ?? "",
    state: profile?.state ?? "",
    phone: profile?.phone ?? "",
    linkedinUrl: profile?.linkedinUrl ?? "",
    lattesUrl: profile?.lattesUrl ?? "",
    portfolioUrl: profile?.portfolioUrl ?? "",
    status: profile?.status ?? "ACTIVE",
    workModality: profile?.workModality ?? "",
    availableForRelocation: profile?.availableForRelocation ?? false,
    isPublic: profile?.isPublic ?? true,
  };
}

// Campo vazio vira null, para que o usuário consiga limpar um valor já salvo.
const nullable = (value: string) => value.trim() || null;

export default function ProfileForm({ profile, onSaved }: ProfileFormProps) {
  const [form, setForm] = useState<FormState>(() => toFormState(profile));
  const [validationError, setValidationError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const { createMyProfile, updateMyProfile, isSaving, error, clearError } =
    useTalentBank();

  const isEditing = profile !== null;
  const displayedError = validationError ?? error;

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setValidationError(null);
    setSaved(false);
    if (error) clearError();
  }

  function validate(): string | null {
    const state = form.state.trim();

    if (state && !/^[A-Za-z]{2}$/.test(state)) {
      return "Informe a sigla do estado com 2 letras (ex: CE).";
    }

    const urls: [string, string][] = [
      ["LinkedIn", form.linkedinUrl],
      ["Lattes", form.lattesUrl],
      ["Portfólio", form.portfolioUrl],
    ];

    for (const [label, value] of urls) {
      if (value.trim() && !isValidUrl(value.trim())) {
        return `O link do ${label} deve começar com http:// ou https://.`;
      }
    }

    return null;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    const message = validate();

    if (message) {
      setValidationError(message);
      return;
    }

    const input: TalentProfileInput = {
      headline: nullable(form.headline),
      bio: nullable(form.bio),
      city: nullable(form.city),
      state: form.state.trim().toUpperCase() || null,
      phone: nullable(form.phone),
      linkedinUrl: nullable(form.linkedinUrl),
      lattesUrl: nullable(form.lattesUrl),
      portfolioUrl: nullable(form.portfolioUrl),
      status: form.status,
      workModality: form.workModality || null,
      availableForRelocation: form.availableForRelocation,
      isPublic: form.isPublic,
    };

    const success = isEditing
      ? await updateMyProfile(input)
      : await createMyProfile(input);

    if (success) {
      setSaved(true);
      onSaved?.();
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 py-2">
      <ErrorAlert message={displayedError} />

      <FormField label="Título profissional" htmlFor="talent-headline">
        <Input
          id="talent-headline"
          value={form.headline}
          onChange={(event) => setField("headline", event.target.value)}
          placeholder="Ex: Professora de Matemática | Formadora"
          maxLength={150}
          disabled={isSaving}
        />
      </FormField>

      <FormField label="Sobre mim" htmlFor="talent-bio">
        <textarea
          id="talent-bio"
          value={form.bio}
          onChange={(event) => setField("bio", event.target.value)}
          placeholder="Conte um pouco sobre sua trajetória e interesses."
          maxLength={5000}
          disabled={isSaving}
          className={TEXTAREA_CLASSNAME}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-[1fr_100px]">
        <FormField label="Cidade" htmlFor="talent-city">
          <Input
            id="talent-city"
            value={form.city}
            onChange={(event) => setField("city", event.target.value)}
            maxLength={100}
            disabled={isSaving}
          />
        </FormField>

        <FormField label="UF" htmlFor="talent-state">
          <Input
            id="talent-state"
            value={form.state}
            onChange={(event) =>
              setField("state", event.target.value.toUpperCase())
            }
            placeholder="CE"
            maxLength={2}
            disabled={isSaving}
          />
        </FormField>
      </div>

      <FormField label="Telefone" htmlFor="talent-phone">
        <Input
          id="talent-phone"
          inputMode="tel"
          value={form.phone}
          onChange={(event) => setField("phone", event.target.value)}
          placeholder="(85) 90000-0000"
          maxLength={20}
          disabled={isSaving}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Modalidade de trabalho" htmlFor="talent-modality">
          <select
            id="talent-modality"
            value={form.workModality}
            onChange={(event) =>
              setField("workModality", event.target.value as WorkModality | "")
            }
            disabled={isSaving}
            className={SELECT_CLASSNAME}
          >
            <option value="">Não informada</option>
            {Object.entries(MODALITY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Situação" htmlFor="talent-status">
          <select
            id="talent-status"
            value={form.status}
            onChange={(event) =>
              setField("status", event.target.value as TalentStatus)
            }
            disabled={isSaving}
            className={SELECT_CLASSNAME}
          >
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <FormField label="LinkedIn" htmlFor="talent-linkedin">
        <Input
          id="talent-linkedin"
          value={form.linkedinUrl}
          onChange={(event) => setField("linkedinUrl", event.target.value)}
          placeholder="https://linkedin.com/in/seu-perfil"
          disabled={isSaving}
        />
      </FormField>

      <FormField label="Currículo Lattes" htmlFor="talent-lattes">
        <Input
          id="talent-lattes"
          value={form.lattesUrl}
          onChange={(event) => setField("lattesUrl", event.target.value)}
          placeholder="http://lattes.cnpq.br/..."
          disabled={isSaving}
        />
      </FormField>

      <FormField label="Portfólio" htmlFor="talent-portfolio">
        <Input
          id="talent-portfolio"
          value={form.portfolioUrl}
          onChange={(event) => setField("portfolioUrl", event.target.value)}
          placeholder="https://..."
          disabled={isSaving}
        />
      </FormField>

      <div className="space-y-3 rounded-lg border p-4">
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            checked={form.isPublic}
            onChange={(event) => setField("isPublic", event.target.checked)}
            disabled={isSaving}
            className="mt-0.5 size-4"
          />
          <span>
            <span className="font-medium">Perfil visível</span>
            <span className="block text-muted-foreground">
              Permite que outros usuários da plataforma encontrem e vejam seu
              perfil, incluindo e-mail e telefone. Só aparece quando a situação
              é "Disponível".
            </span>
          </span>
        </label>

        <label className="flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={form.availableForRelocation}
            onChange={(event) =>
              setField("availableForRelocation", event.target.checked)
            }
            disabled={isSaving}
            className="size-4"
          />
          <span className="font-medium">
            Tenho disponibilidade para mudança
          </span>
        </label>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        {saved && (
          <span className="text-sm text-green-700">Alterações salvas.</span>
        )}

        <Button type="submit" disabled={isSaving}>
          {isSaving && <Loader2Icon className="animate-spin" />}
          {isEditing ? "Salvar alterações" : "Criar meu perfil"}
        </Button>
      </div>
    </form>
  );
}
