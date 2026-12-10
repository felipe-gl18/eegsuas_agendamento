import type {
  SkillLevel,
  TalentStatus,
  WorkModality,
} from "../../contexts/talent-bank/types";

export const STATUS_LABELS: Record<TalentStatus, string> = {
  ACTIVE: "Disponível",
  INACTIVE: "Indisponível",
  DRAFT: "Rascunho",
};

export const STATUS_STYLES: Record<TalentStatus, string> = {
  ACTIVE: "bg-green-50 text-green-700",
  INACTIVE: "bg-muted text-muted-foreground",
  DRAFT: "bg-yellow-50 text-yellow-700",
};

export const MODALITY_LABELS: Record<WorkModality, string> = {
  ONSITE: "Presencial",
  REMOTE: "Remoto",
  HYBRID: "Híbrido",
};

export const SKILL_LEVEL_LABELS: Record<SkillLevel, string> = {
  BEGINNER: "Iniciante",
  INTERMEDIATE: "Intermediário",
  ADVANCED: "Avançado",
  EXPERT: "Especialista",
};

export const SELECT_CLASSNAME =
  "h-9 w-full rounded-md border bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60";

export const TEXTAREA_CLASSNAME =
  "min-h-24 w-full rounded-md border bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60";

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";

  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";

  return (first + last).toUpperCase();
}

// As datas vêm em UTC; sem o timeZone, "2024-03-01" apareceria como fevereiro.
export function formatMonth(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatPeriod(
  start: string | null,
  end: string | null,
  openLabel = "Atual",
): string {
  if (!start) return end ? formatMonth(end) : "";

  return `${formatMonth(start)} - ${end ? formatMonth(end) : openLabel}`;
}

// ISO -> valor aceito por <input type="date">
export function toDateInput(iso: string | null): string {
  return iso ? iso.slice(0, 10) : "";
}

export function formatLocation(
  city: string | null,
  state: string | null,
): string {
  return [city, state].filter(Boolean).join(" - ");
}

export function isValidUrl(value: string): boolean {
  return /^https?:\/\/\S+\.\S+$/i.test(value);
}
