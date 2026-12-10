import { useEffect, useState } from "react";
import { EyeIcon, MapPinIcon, UsersRoundIcon } from "lucide-react";

import { useTalentBank } from "../../contexts/talent-bank/useTalentBank";
import { useAuthentication } from "../../contexts/authentication/useAuthentication";
import type { TalentProfile } from "../../contexts/talent-bank/types";

import { Button } from "../../components/ui/button";
import { Skeleton } from "../../components/ui/skeleton";

import { DataPagination } from "../../components/shared/DataPagination";
import { DataSearch } from "../../components/shared/DataSearch.tsx";

import TalentAvatar from "./TalentAvatar";
import TalentProfileDetailsDialog from "./TalentProfileDetailsDialog";
import {
  MODALITY_LABELS,
  STATUS_LABELS,
  STATUS_STYLES,
  formatLocation,
} from "./talentBankUtils";

const PAGE_SIZE = 9;
const MAX_VISIBLE_SKILLS = 4;

interface TalentBankListProps {
  // Muda quando o perfil do usuário é alterado, para recarregar a lista.
  refreshKey?: number;
}

export default function TalentBankList({
  refreshKey = 0,
}: TalentBankListProps) {
  const { user: authenticatedUser } = useAuthentication();
  const { profiles, meta, isLoading, error, fetchProfiles } = useTalentBank();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<TalentProfile | null>(null);

  // Fetch profiles whenever pagination, search or refreshKey changes.
  useEffect(() => {
    fetchProfiles({ page, limit: PAGE_SIZE, search }).catch(() => {
      // Error is already handled by the context.
    });
  }, [fetchProfiles, page, search, refreshKey]);

  const handleRetry = () => {
    fetchProfiles({ page, limit: PAGE_SIZE, search }).catch(() => {});
  };

  return (
    <div className="space-y-5">
      {/* Search and results count */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <DataSearch
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Pesquisar por nome, habilidade, cidade..."
        />

        <p className="text-sm text-muted-foreground">
          {meta?.total ?? 0}{" "}
          {(meta?.total ?? 0) === 1
            ? "perfil encontrado"
            : "perfis encontrados"}
        </p>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="space-y-3 rounded-xl border p-5">
              <div className="flex items-center gap-3">
                <Skeleton className="size-12 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>

              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-9 w-full" />
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {!isLoading && error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
          <p className="text-sm text-destructive">{error}</p>

          <Button variant="outline" className="mt-3" onClick={handleRetry}>
            Tentar novamente
          </Button>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !error && profiles.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-14 text-center">
          <div className="mb-4 rounded-full bg-[#514949]/10 p-4">
            <UsersRoundIcon className="size-8 text-[#514949]" />
          </div>

          <h3 className="font-semibold text-[#514949]">
            {search.trim()
              ? "Nenhum perfil encontrado"
              : "Nenhum perfil no banco de talentos"}
          </h3>

          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {search.trim()
              ? "Tente utilizar outro termo de pesquisa."
              : "Os perfis publicados pelos usuários aparecerão aqui."}
          </p>
        </div>
      )}

      {/* Profile cards */}
      {!isLoading && !error && profiles.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {profiles.map((profile) => {
            const location = formatLocation(profile.city, profile.state);
            const isSelf = profile.userId === authenticatedUser?.id;
            const hiddenSkills = profile.skills.length - MAX_VISIBLE_SKILLS;

            return (
              <div
                key={profile.id}
                className="group flex flex-col rounded-xl border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                {/* Header */}
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <TalentAvatar
                      name={profile.user.name}
                      photoUrl={profile.photoUrl}
                    />

                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-[#514949]">
                        {profile.user.name}
                        {isSelf && (
                          <span className="ml-2 text-xs font-normal text-muted-foreground">
                            (você)
                          </span>
                        )}
                      </h3>

                      <p className="truncate text-xs text-muted-foreground">
                        {profile.headline || "Sem título profissional"}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${STATUS_STYLES[profile.status]}`}
                  >
                    {STATUS_LABELS[profile.status]}
                  </span>
                </div>

                {/* Information */}
                <div className="space-y-3 border-t pt-4">
                  <div className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
                    <MapPinIcon className="size-4 shrink-0" />
                    <span className="truncate">
                      {location || "Localização não informada"}
                      {profile.workModality &&
                        ` · ${MODALITY_LABELS[profile.workModality]}`}
                    </span>
                  </div>

                  {profile.skills.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {profile.skills
                        .slice(0, MAX_VISIBLE_SKILLS)
                        .map((skill) => (
                          <span
                            key={skill.id}
                            className="rounded-full bg-[#514949]/10 px-2.5 py-0.5 text-xs font-medium text-[#514949]"
                          >
                            {skill.name}
                          </span>
                        ))}

                      {hiddenSkills > 0 && (
                        <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
                          +{hiddenSkills}
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Nenhuma habilidade cadastrada.
                    </p>
                  )}
                </div>

                {/* Footer */}
                <div className="mt-auto flex items-center justify-end gap-1 border-t pt-3 mt-4">
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Visualizar perfil"
                    onClick={() => setSelected(profile)}
                  >
                    <EyeIcon className="size-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {!isLoading && !error && meta && meta.totalPages > 1 && (
        <DataPagination
          currentPage={meta.page}
          totalPages={meta.totalPages}
          totalItems={meta.total}
          pageSize={meta.limit}
          onPageChange={setPage}
          showSummary
        />
      )}

      <TalentProfileDetailsDialog
        profile={selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      />
    </div>
  );
}
