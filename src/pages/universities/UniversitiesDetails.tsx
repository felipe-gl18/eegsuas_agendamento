import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  GraduationCap,
  Mail,
  FileText,
  AlertCircle,
  Hash,
  BadgeCheck,
  CalendarDays,
  ExternalLink,
} from "lucide-react";

import { Button } from "../../components/ui/button";
import { Skeleton } from "../../components/ui/skeleton";
import { useUniversity } from "../../contexts/universities/useUniversity";

import AddUniversityRepresentativeDialog from "./AddUniversityRepresentativeDialog";
import UniversityRepresentativesSheet from "./UniversityRepresentativeSheet";

// --------------------------------------------------------------------------
// Helpers
// --------------------------------------------------------------------------

function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    PENDING: "Pendente",
    VERIFIED: "Verificada",
    REJECTED: "Rejeitada",
  };

  return labels[status] ?? status;
}

function getStatusClass(status: string) {
  const classes: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-700",
    VERIFIED: "bg-green-100 text-green-700",
    REJECTED: "bg-red-100 text-red-700",
  };

  return classes[status] ?? "bg-muted text-muted-foreground";
}

function getUniversityTypeLabel(type: string) {
  const labels: Record<string, string> = {
    PUBLIC: "Pública",
    PRIVATE: "Privada",
  };

  return labels[type] ?? type;
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(date));
}

function formatCnpj(cnpj: string) {
  const digits = cnpj.replace(/\D/g, "");

  if (digits.length !== 14) return cnpj;

  return digits.replace(
    /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
    "$1.$2.$3/$4-$5",
  );
}

// --------------------------------------------------------------------------
// Component
// --------------------------------------------------------------------------

export default function UniversityDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    currentUniversity,
    isLoading,
    error,
    fetchUniversityById,
    clearError,
  } = useUniversity();

  // ------------------------------------------------------------------------
  // Fetch university
  // ------------------------------------------------------------------------

  useEffect(() => {
    if (id) {
      fetchUniversityById(id).catch(() => {});
    }

    return () => {
      clearError();
    };
  }, [id, fetchUniversityById, clearError]);

  // ------------------------------------------------------------------------
  // Loading
  // ------------------------------------------------------------------------

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />

        <div className="rounded-xl border bg-card p-6">
          <div className="flex items-center gap-4">
            <Skeleton className="size-16 rounded-xl" />

            <div className="flex-1 space-y-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-16 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------------
  // Error
  // ------------------------------------------------------------------------

  if (error || !currentUniversity) {
    return (
      <div className="space-y-5">
        <Button
          variant="ghost"
          className="gap-2 text-[#514949]"
          onClick={() => navigate("/dashboard/universities")}
        >
          <ArrowLeft className="size-4" />
          Voltar para universidades
        </Button>

        <div className="flex flex-col items-center justify-center rounded-xl border border-destructive/30 bg-destructive/5 px-6 py-14 text-center">
          <AlertCircle className="mb-4 size-10 text-destructive" />

          <h3 className="font-semibold text-[#514949]">
            Não foi possível carregar a universidade
          </h3>

          <p className="mt-2 text-sm text-muted-foreground">
            {error ?? "Universidade não encontrada."}
          </p>

          <Button
            variant="outline"
            className="mt-4"
            onClick={() => {
              if (id) fetchUniversityById(id).catch(() => {});
            }}
          >
            Tentar novamente
          </Button>
        </div>
      </div>
    );
  }

  const university = currentUniversity;

  // ------------------------------------------------------------------------
  // Details
  // ------------------------------------------------------------------------

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Button
            variant="ghost"
            className="mb-2 -ml-3 gap-2 text-[#514949]"
            onClick={() => navigate("/dashboard/universities")}
          >
            <ArrowLeft className="size-4" />
            Voltar para universidades
          </Button>

          <h1 className="text-2xl font-bold tracking-tight text-[#514949]">
            Detalhes da universidade
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Consulte as informações institucionais e gerencie os representantes.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3 sm:ml-auto">
          <AddUniversityRepresentativeDialog universityId={id!} />

          <UniversityRepresentativesSheet universityId={id!} />
        </div>
      </div>

      {/* University Profile */}
      <section className="rounded-xl border bg-card p-5 shadow-sm sm:p-6">
        {/* Profile Header */}
        <div className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-center">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-[#514949]/10">
            <GraduationCap className="size-8 text-[#514949]" />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-[#514949]">
              {university.name}
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              {university.acronym
                ? `Sigla: ${university.acronym}`
                : "Sem sigla cadastrada"}
            </p>
          </div>

          {/* Status */}
          <div>
            <span
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusClass(
                university.status,
              )}`}
            >
              <BadgeCheck className="size-4" />
              {getStatusLabel(university.status)}
            </span>
          </div>
        </div>

        {/* University Information */}
        <div className="pt-6">
          <h3 className="mb-5 font-semibold text-[#514949]">
            Informações institucionais
          </h3>

          <div className="grid gap-6 sm:grid-cols-2">
            {/* Name */}
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-[#514949]/10 p-2">
                <Building2 className="size-4 text-[#514949]" />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">
                  Nome da universidade
                </p>

                <p className="mt-1 font-medium text-[#514949]">
                  {university.name}
                </p>
              </div>
            </div>

            {/* Acronym */}
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-[#514949]/10 p-2">
                <Hash className="size-4 text-[#514949]" />
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Sigla</p>

                <p className="mt-1 font-medium text-[#514949]">
                  {university.acronym}
                </p>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-[#514949]/10 p-2">
                <Mail className="size-4 text-[#514949]" />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">
                  E-mail institucional
                </p>

                <a
                  href={`mailto:${university.email}`}
                  className="mt-1 block break-all font-medium text-[#514949] hover:underline"
                >
                  {university.email}
                </a>
              </div>
            </div>

            {/* CNPJ */}
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-[#514949]/10 p-2">
                <Hash className="size-4 text-[#514949]" />
              </div>

              <div>
                <p className="text-xs text-muted-foreground">CNPJ</p>

                <p className="mt-1 font-medium text-[#514949]">
                  {formatCnpj(university.cnpj)}
                </p>
              </div>
            </div>

            {/* Type */}
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-[#514949]/10 p-2">
                <Building2 className="size-4 text-[#514949]" />
              </div>

              <div>
                <p className="text-xs text-muted-foreground">
                  Tipo de universidade
                </p>

                <p className="mt-1 font-medium text-[#514949]">
                  {getUniversityTypeLabel(university.type)}
                </p>
              </div>
            </div>

            {/* Status */}
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-[#514949]/10 p-2">
                <BadgeCheck className="size-4 text-[#514949]" />
              </div>

              <div>
                <p className="text-xs text-muted-foreground">
                  Status de verificação
                </p>

                <p className="mt-1 font-medium text-[#514949]">
                  {getStatusLabel(university.status)}
                </p>
              </div>
            </div>

            {/* Created At */}
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-[#514949]/10 p-2">
                <CalendarDays className="size-4 text-[#514949]" />
              </div>

              <div>
                <p className="text-xs text-muted-foreground">
                  Data de cadastro
                </p>

                <p className="mt-1 font-medium text-[#514949]">
                  {formatDate(university.createdAt)}
                </p>
              </div>
            </div>
          </div>

          {/* Institutional Document */}
          <div className="mt-8 border-t pt-6">
            <div className="mb-3 flex items-center gap-2">
              <div className="rounded-lg bg-[#514949]/10 p-2">
                <FileText className="size-4 text-[#514949]" />
              </div>

              <h3 className="font-semibold text-[#514949]">
                Documento de vínculo institucional
              </h3>
            </div>

            <div className="rounded-lg bg-[#514949]/5 p-4">
              {university.institutionalBondUrl ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <FileText className="size-6 shrink-0 text-[#514949]" />

                    <div>
                      <p className="text-sm font-medium text-[#514949]">
                        Documento institucional
                      </p>

                      <p className="text-xs text-muted-foreground">
                        Termo de vínculo institucional em PDF
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      window.open(
                        university.institutionalBondUrl!,
                        "_blank",
                        "noopener,noreferrer",
                      )
                    }
                  >
                    <ExternalLink className="size-4" />
                    Visualizar documento
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Nenhum documento institucional cadastrado.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
