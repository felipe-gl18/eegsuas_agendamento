import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Eye,
  GraduationCap,
  Mail,
  Hash,
  FileText,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Button } from "../../components/ui/button";
import { Skeleton } from "../../components/ui/skeleton";
import { DataSearch } from "../../components/shared/DataSearch.tsx";
import { useUniversity } from "../../contexts/universities/useUniversity.tsx";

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

export default function UniversitiesList() {
  const navigate = useNavigate();

  const { universities, isLoading, error, fetchUniversities, clearError } =
    useUniversity();

  const [search, setSearch] = useState("");

  // ------------------------------------------------------------------------
  // Fetch universities
  // ------------------------------------------------------------------------

  useEffect(() => {
    fetchUniversities().catch(() => {
      // Erro já tratado pelo contexto.
    });

    return () => {
      clearError();
    };
  }, [fetchUniversities, clearError]);

  // ------------------------------------------------------------------------
  // Search
  // ------------------------------------------------------------------------

  const filteredUniversities = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) return universities;

    return universities.filter((university) => {
      return (
        university.name.toLowerCase().includes(normalizedSearch) ||
        university.acronym.toLowerCase().includes(normalizedSearch) ||
        university.email.toLowerCase().includes(normalizedSearch) ||
        university.cnpj.includes(normalizedSearch)
      );
    });
  }, [universities, search]);

  // ----------------------
  // Logs
  // ----------------------
  console.log(filteredUniversities);

  // ------------------------------------------------------------------------
  // Retry
  // ------------------------------------------------------------------------

  const handleRetry = () => {
    fetchUniversities().catch(() => {});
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
          placeholder="Pesquisar universidades..."
        />

        <p className="text-sm text-muted-foreground">
          {filteredUniversities.length}{" "}
          {filteredUniversities.length === 1
            ? "universidade encontrada"
            : "universidades encontradas"}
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
              <Skeleton className="h-4 w-2/3" />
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
      {!isLoading && !error && filteredUniversities.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-14 text-center">
          <div className="mb-4 rounded-full bg-[#514949]/10 p-4">
            <Building2 className="size-8 text-[#514949]" />
          </div>

          <h3 className="font-semibold text-[#514949]">
            {search.trim()
              ? "Nenhuma universidade encontrada"
              : "Nenhuma universidade cadastrada"}
          </h3>

          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {search.trim()
              ? "Tente alterar o termo da pesquisa."
              : "As universidades cadastradas na plataforma aparecerão aqui."}
          </p>
        </div>
      )}

      {/* University cards */}
      {!isLoading && !error && filteredUniversities.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredUniversities.map((university) => (
            <div
              key={university.id}
              className="group flex flex-col rounded-xl border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              {/* Header */}
              <div className="mb-4 flex items-start gap-3">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#514949]/10">
                  <GraduationCap className="size-6 text-[#514949]" />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold text-[#514949]">
                    {university.name}
                  </h3>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {university.acronym}
                  </p>
                </div>
              </div>

              {/* Status */}
              <div className="mb-4">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClass(
                    university.status,
                  )}`}
                >
                  {getStatusLabel(university.status)}
                </span>
              </div>

              {/* University information */}
              <div className="space-y-3 border-t pt-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="size-4 shrink-0" />

                  <span className="truncate">{university.email}</span>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Hash className="size-4 shrink-0" />

                  <span className="truncate">CNPJ: {university.cnpj}</span>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Building2 className="size-4 shrink-0" />

                  <span className="truncate">
                    {getUniversityTypeLabel(university.type)}
                  </span>
                </div>

                {university.institutionalBondUrl && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <FileText className="size-4 shrink-0" />

                    <span className="truncate">
                      Documento institucional anexado
                    </span>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="mt-auto mt-4 flex items-center justify-end border-t pt-3">
                <Button
                  variant="ghost"
                  size="icon"
                  title="Visualizar universidade"
                  onClick={() =>
                    navigate(`/dashboard/universities/${university.id}`)
                  }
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
