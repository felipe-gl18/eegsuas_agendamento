import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { Badge } from "../../components/ui/badge";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "../../components/ui/chart";

import type { UploadRequestsMetrics } from "../../contexts/dashboard/types";

import { DashboardEmptyState } from "./DashboardEmptyState";

const requestConfig = {
  total: {
    label: "Solicitações",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const validationConfig = {
  total: {
    label: "Documentos",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

const statusLabels: Record<string, string> = {
  PENDING: "Pendente",
  APPROVED: "Aprovada",
  REJECTED: "Rejeitada",
};

const validationLabels: Record<string, string> = {
  APPROVED: "Aprovado",
  REVIEW: "Em revisão",
  REJECTED: "Rejeitado",
  NOT_VALIDATED: "Não validado",
};

interface UploadRequestsChartProps {
  data: UploadRequestsMetrics;
}

export function UploadRequestsChart({ data }: UploadRequestsChartProps) {
  // Solicitações agrupadas por situação
  const requestData = (data?.byStatus ?? []).map((item) => ({
    name: statusLabels[item.status] ?? item.status,
    total: item._count?.id ?? 0,
  }));

  // Documentos agrupados pelo resultado da validação
  const validationData = (data?.byValidation ?? []).map((item) => ({
    name: validationLabels[item.validationStatus] ?? item.validationStatus,
    total: item._count?.id ?? 0,
  }));

  const hasRequests = requestData.some((item) => item.total > 0);

  const hasValidations = validationData.some((item) => item.total > 0);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Solicitações por situação */}
      <Card>
        <CardHeader>
          <CardTitle>Solicitações por situação</CardTitle>
        </CardHeader>

        <CardContent>
          {!hasRequests ? (
            <DashboardEmptyState />
          ) : (
            <ChartContainer config={requestConfig} className="h-[280px] w-full">
              <BarChart data={requestData} margin={{ top: 10, right: 10 }}>
                <CartesianGrid vertical={false} />

                <XAxis dataKey="name" tickLine={false} axisLine={false} />

                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                />

                <ChartTooltip content={<ChartTooltipContent />} />

                <Bar
                  dataKey="total"
                  fill="var(--color-total)"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      {/* Resultado das validações */}
      <Card>
        <CardHeader>
          <CardTitle>Resultado das validações</CardTitle>
        </CardHeader>

        <CardContent className="space-y-5">
          {!hasValidations ? (
            <DashboardEmptyState />
          ) : (
            <>
              <ChartContainer
                config={validationConfig}
                className="h-[220px] w-full"
              >
                <BarChart data={validationData} margin={{ top: 10, right: 10 }}>
                  <CartesianGrid vertical={false} />

                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    interval={0}
                    tick={{ fontSize: 11 }}
                  />

                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                  />

                  <ChartTooltip content={<ChartTooltipContent />} />

                  <Bar
                    dataKey="total"
                    fill="var(--color-total)"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ChartContainer>

              <div className="space-y-3">
                {data.byValidation.map((item) => (
                  <div
                    key={item.validationStatus}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="text-muted-foreground">
                      {validationLabels[item.validationStatus] ??
                        item.validationStatus}
                    </span>

                    <Badge variant="secondary">
                      {(item._count?.id ?? 0).toLocaleString("pt-BR")}
                    </Badge>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
