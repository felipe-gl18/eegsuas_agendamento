import { useEffect, useMemo, useState } from "react";
import { Building2, Eye, Search, GraduationCap } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Button } from "../../components/ui/button";
import { Skeleton } from "../../components/ui/skeleton";
import { DataSearch } from "../../components/shared/DataSearch.tsx";
import { useUnity } from "../../contexts/unities/useUnity.ts";

export default function UnitiesList() {
  const navigate = useNavigate();

  const { unities, isLoading, error, fetchUnities, clearError } = useUnity();

  const [search, setSearch] = useState("");

  // ------------------------------------------------------------------------
  // Fetch unities
  // ------------------------------------------------------------------------

  useEffect(() => {
    fetchUnities().catch(() => {
      // Erro já tratado pelo contexto.
    });

    return () => {
      clearError();
    };
  }, [fetchUnities, clearError]);

  // ------------------------------------------------------------------------
  // Search
  // ------------------------------------------------------------------------

  const filteredUnities = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) return unities;

    return unities.filter((unity) => {
      return (
        unity.name.toLowerCase().includes(normalizedSearch) ||
        (unity.acronym ?? "").toLowerCase().includes(normalizedSearch)
      );
    });
  }, [unities, search]);

  // ------------------------------------------------------------------------
  // Retry
  // ------------------------------------------------------------------------

  const handleRetry = () => {
    fetchUnities().catch(() => {});
  };

  // ------------------------------------------------------------------------
  // Render
  // ------------------------------------------------------------------------

  return (
    <div className="space-y-5">
      {/* Search and results count */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <DataSearch
          value={search}
          onChange={setSearch}
          placeholder="Pesquisar unidades..."
        />

        <p className="text-sm text-muted-foreground">
          {filteredUnities.length}{" "}
          {filteredUnities.length === 1
            ? "unidade encontrada"
            : "unidades encontradas"}
        </p>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="space-y-3 rounded-xl border p-5">
              <div className="flex items-center gap-3">
                <Skeleton className="size-12 rounded-xl" />

                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </div>

              <Skeleton className="h-4 w-full" />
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
      {!isLoading && !error && filteredUnities.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-14 text-center">
          <div className="mb-4 rounded-full bg-[#514949]/10 p-4">
            <Building2 className="size-8 text-[#514949]" />
          </div>

          <h3 className="font-semibold text-[#514949]">
            {search.trim()
              ? "Nenhuma unidade encontrada"
              : "Nenhuma unidade cadastrada"}
          </h3>

          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {search.trim()
              ? "Tente alterar o termo da pesquisa."
              : "As unidades cadastradas na plataforma aparecerão aqui."}
          </p>
        </div>
      )}

      {/* Unity cards */}
      {!isLoading && !error && filteredUnities.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredUnities.map((unity) => (
            <div
              key={unity.id}
              className="group flex flex-col rounded-xl border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              {/* Header */}
              <div className="mb-4 flex items-start gap-3">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#514949]/10">
                  <Building2 className="size-6 text-[#514949]" />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold text-[#514949]">
                    {unity.name}
                  </h3>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {unity.acronym
                      ? `Sigla: ${unity.acronym}`
                      : "Sem sigla cadastrada"}
                  </p>
                </div>
              </div>

              {/* Unity information */}
              <div className="space-y-3 border-t pt-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <GraduationCap className="size-4 shrink-0" />

                  <span className="truncate">Unidade institucional</span>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Building2 className="size-4 shrink-0" />

                  <span className="truncate">
                    {unity.acronym
                      ? `${unity.acronym} - ${unity.name}`
                      : unity.name}
                  </span>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-auto flex items-center justify-end border-t pt-3 mt-4">
                <Button
                  variant="ghost"
                  size="icon"
                  title="Visualizar unidade"
                  onClick={() => navigate(`/dashboard/unities/${unity.id}`)}
                >
                  <Eye className="size-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
