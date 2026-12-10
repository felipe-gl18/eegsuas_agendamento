import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  UsersRound,
  GraduationCap,
  UserRound,
  BriefcaseBusiness,
  FileText,
  AlertCircle,
  Hash,
} from "lucide-react";

import { Button } from "../../components/ui/button";
import { Skeleton } from "../../components/ui/skeleton";
import { useUnity } from "../../contexts/unities/useUnity";
import UnityMembers from "./UnityMembers";
import UnityConsultantsSheet from "./UnityConsultantsSheet";
import AddUnityConsultantDialog from "./AddUnityConsultantDialog";

export default function UnityDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { currentUnity, isLoading, error, fetchUnityById, clearError } =
    useUnity();

  // ------------------------------------------------------------------------
  // Fetch unity
  // ------------------------------------------------------------------------

  useEffect(() => {
    if (id) {
      fetchUnityById(id).catch(() => {});
    }

    return () => {
      clearError();
    };
  }, [id, fetchUnityById, clearError]);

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
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-16 w-full" />
            ))}
          </div>
        </div>

        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  // ------------------------------------------------------------------------
  // Error
  // ------------------------------------------------------------------------

  if (error || !currentUnity) {
    return (
      <div className="space-y-5">
        <Button
          variant="ghost"
          className="gap-2 text-[#514949]"
          onClick={() => navigate("/dashboard/unities")}
        >
          <ArrowLeft className="size-4" />
          Voltar para unidades
        </Button>

        <div className="flex flex-col items-center justify-center rounded-xl border border-destructive/30 bg-destructive/5 px-6 py-14 text-center">
          <AlertCircle className="mb-4 size-10 text-destructive" />

          <h3 className="font-semibold text-[#514949]">
            Não foi possível carregar a unidade
          </h3>

          <p className="mt-2 text-sm text-muted-foreground">
            {error ?? "Unidade não encontrada."}
          </p>

          <Button
            variant="outline"
            className="mt-4"
            onClick={() => {
              if (id) fetchUnityById(id).catch(() => {});
            }}
          >
            Tentar novamente
          </Button>
        </div>
      </div>
    );
  }

  const unity = currentUnity;

  // ------------------------------------------------------------------------
  // Details
  // ------------------------------------------------------------------------

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Informações à esquerda */}
        <div>
          <Button
            variant="ghost"
            className="mb-2 -ml-3 gap-2 text-[#514949]"
            onClick={() => navigate("/dashboard/unities")}
          >
            <ArrowLeft className="size-4" />
            Voltar para unidades
          </Button>

          <h1 className="text-2xl font-bold tracking-tight text-[#514949]">
            Detalhes da unidade
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Consulte as informações, membros e consultores vinculados à unidade.
          </p>
        </div>

        {/* Ações à direita */}
        <div className="flex flex-wrap gap-3 sm:ml-auto">
          <AddUnityConsultantDialog unityId={id!} />
          <UnityConsultantsSheet unityId={id!} />
        </div>
      </div>

      {/* Unity Profile */}
      <section className="rounded-xl border bg-card p-5 shadow-sm sm:p-6">
        {/* Profile Header */}
        <div className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-center">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-[#514949]/10">
            <Building2 className="size-8 text-[#514949]" />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-[#514949]">{unity.name}</h2>

            <p className="mt-1 text-sm text-muted-foreground">
              {unity.acronym
                ? `Sigla: ${unity.acronym}`
                : "Sem sigla cadastrada"}
            </p>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid gap-4 border-b py-6 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-xl bg-[#514949]/5 p-4">
            <div className="rounded-lg bg-[#514949]/10 p-2">
              <UsersRound className="size-5 text-[#514949]" />
            </div>

            <div>
              <p className="text-xs text-muted-foreground">
                Membros vinculados
              </p>

              <p className="text-xl font-bold text-[#514949]">
                {unity._count.users}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-[#514949]/5 p-4">
            <div className="rounded-lg bg-[#514949]/10 p-2">
              <GraduationCap className="size-5 text-[#514949]" />
            </div>

            <div>
              <p className="text-xs text-muted-foreground">
                Consultores vinculados
              </p>

              <p className="text-xl font-bold text-[#514949]">
                {unity._count.consultants}
              </p>
            </div>
          </div>
        </div>

        {/* Unity Information */}
        <div className="pt-6">
          <h3 className="mb-5 font-semibold text-[#514949]">
            Informações da unidade
          </h3>

          <div className="grid gap-6 sm:grid-cols-2">
            {/* Name */}
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-[#514949]/10 p-2">
                <Building2 className="size-4 text-[#514949]" />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Nome da unidade</p>

                <p className="mt-1 font-medium text-[#514949]">{unity.name}</p>
              </div>
            </div>

            {/* Acronym */}
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-[#514949]/10 p-2">
                <Hash className="size-4 text-[#514949]" />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Sigla</p>

                <p className="mt-1 font-medium text-[#514949]">
                  {unity.acronym ?? "Não cadastrada"}
                </p>
              </div>
            </div>

            {/* Members */}
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-[#514949]/10 p-2">
                <UserRound className="size-4 text-[#514949]" />
              </div>

              <div>
                <p className="text-xs text-muted-foreground">
                  Total de membros
                </p>

                <p className="mt-1 font-medium text-[#514949]">
                  {unity._count.users}
                </p>
              </div>
            </div>

            {/* Consultants */}
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-[#514949]/10 p-2">
                <BriefcaseBusiness className="size-4 text-[#514949]" />
              </div>

              <div>
                <p className="text-xs text-muted-foreground">
                  Total de consultores
                </p>

                <p className="mt-1 font-medium text-[#514949]">
                  {unity._count.consultants}
                </p>
              </div>
            </div>
          </div>

          {/* Policy */}
          <div className="mt-8 border-t pt-6">
            <div className="mb-3 flex items-center gap-2">
              <div className="rounded-lg bg-[#514949]/10 p-2">
                <FileText className="size-4 text-[#514949]" />
              </div>

              <h3 className="font-semibold text-[#514949]">
                Política da unidade
              </h3>
            </div>

            <div className="rounded-lg bg-[#514949]/5 p-4">
              {unity.policy ? (
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                  {unity.policy}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Nenhuma política cadastrada para esta unidade.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Members */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#514949]">
            Membros da unidade
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Pessoas vinculadas à unidade e seus respectivos perfis de acesso.
          </p>
        </div>
        <UnityMembers unityId={id!} />
      </section>
    </div>
  );
}
