import { useEffect } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "../../components/ui/alert";
import { Button } from "../../components/ui/button";
import { Skeleton } from "../../components/ui/skeleton";

import { useDashboard } from "../../contexts/dashboard/useDashboard";

import { DashboardHeader } from "./DashboardHeader";
import { DashboardFilters } from "./DashboardFilters";
import { DashboardOverview } from "./DashboardOverview";
import { UsersCharts } from "./UsersCharts";
import { UniversitiesCharts } from "./UniversitiesCharts";
import { TrainingTracksCharts } from "./TrainingTracksCharts";
import { AttendanceChart } from "./AttendanceChart";
import { UploadRequestsChart } from "./UploadRequestsChart";
import { AnnouncementsChart } from "./AnnouncementsChart";

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-[340px] rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export function Dashboard() {
  const {
    overview,
    usersMetrics,
    universitiesMetrics,
    trainingTracksMetrics,
    enrollmentsMetrics,
    attendanceMetrics,
    uploadRequestsMetrics,
    announcementsMetrics,

    period,
    setPeriod,

    isLoading,
    error,

    fetchAllMetrics,
    clearError,
  } = useDashboard();

  useEffect(() => {
    void fetchAllMetrics();
  }, [fetchAllMetrics]);

  function handleRefresh() {
    clearError();
    void fetchAllMetrics();
  }

  function handlePeriodChange(newPeriod: typeof period) {
    if (
      newPeriod.startDate &&
      newPeriod.endDate &&
      newPeriod.startDate > newPeriod.endDate
    ) {
      return;
    }

    setPeriod(newPeriod);
  }

  return (
    <div className="min-h-screen space-y-8 bg-background p-4 md:p-6 lg:p-8">
      <DashboardHeader isLoading={isLoading} onRefresh={handleRefresh} />

      <DashboardFilters period={period} onChange={handlePeriodChange} />

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />

          <AlertTitle>Erro ao carregar o dashboard</AlertTitle>

          <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
            <span>{error}</span>

            <Button size="sm" variant="outline" onClick={handleRefresh}>
              <RefreshCw className="mr-2 size-4" />
              Tentar novamente
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {isLoading && !overview ? (
        <DashboardSkeleton />
      ) : (
        <>
          {overview && (
            <section className="space-y-4">
              <h2 className="text-lg font-semibold tracking-tight">
                Indicadores gerais
              </h2>

              <DashboardOverview data={overview} />
            </section>
          )}

          {usersMetrics && (
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">
                  Usuários
                </h2>

                <p className="text-sm text-muted-foreground">
                  Distribuição e perfil dos usuários cadastrados.
                </p>
              </div>

              <UsersCharts data={usersMetrics} />
            </section>
          )}

          {universitiesMetrics && (
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">
                  Universidades
                </h2>

                <p className="text-sm text-muted-foreground">
                  Distribuição institucional e situação dos cadastros.
                </p>
              </div>

              <UniversitiesCharts data={universitiesMetrics} />
            </section>
          )}

          {trainingTracksMetrics && enrollmentsMetrics && (
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">
                  Formações e matrículas
                </h2>

                <p className="text-sm text-muted-foreground">
                  Acompanhamento das formações e participação dos usuários.
                </p>
              </div>

              <TrainingTracksCharts
                tracks={trainingTracksMetrics}
                enrollments={enrollmentsMetrics}
              />
            </section>
          )}

          {attendanceMetrics && (
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">
                  Frequência
                </h2>

                <p className="text-sm text-muted-foreground">
                  Indicadores de presença e ausência nas formações.
                </p>
              </div>

              <AttendanceChart data={attendanceMetrics} />
            </section>
          )}

          {uploadRequestsMetrics && (
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">
                  Gestão documental
                </h2>

                <p className="text-sm text-muted-foreground">
                  Solicitações e resultados das validações automáticas.
                </p>
              </div>

              <UploadRequestsChart data={uploadRequestsMetrics} />
            </section>
          )}

          {announcementsMetrics && (
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">
                  Comunicados
                </h2>

                <p className="text-sm text-muted-foreground">
                  Acompanhamento da distribuição e entregabilidade dos e-mails.
                </p>
              </div>

              <AnnouncementsChart data={announcementsMetrics} />
            </section>
          )}
        </>
      )}
    </div>
  );
}
