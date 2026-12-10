import { Pie, PieChart, Cell } from "recharts";
import { Mail, Send, AlertCircle, Clock } from "lucide-react";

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
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "../../components/ui/chart";

import type { AnnouncementsMetrics } from "../../contexts/dashboard/types";

import { DashboardEmptyState } from "./DashboardEmptyState";

const emailConfig = {
  SENT: {
    label: "Enviados",
    color: "var(--chart-2)",
  },
  PENDING: {
    label: "Pendentes",
    color: "var(--chart-3)",
  },
  FAILED: {
    label: "Falhas",
    color: "var(--chart-5)",
  },
} satisfies ChartConfig;

interface AnnouncementsChartProps {
  data: AnnouncementsMetrics;
}

export function AnnouncementsChart({ data }: AnnouncementsChartProps) {
  const emailStatuses = Array.isArray(data?.byEmailStatus)
    ? data.byEmailStatus
    : [];

  // Aceita tanto o retorno do Prisma quanto uma contagem normalizada.
  const getCount = (
    item: AnnouncementsMetrics["byEmailStatus"][number],
  ): number => {
    const count = Number(item?._count?.id ?? 0);

    return Number.isFinite(count) ? count : 0;
  };

  const getStatusCount = (status: string) => {
    const item = emailStatuses.find((entry) => entry?.emailStatus === status);

    return item ? getCount(item) : 0;
  };

  const sent = getStatusCount("SENT");
  const pending = getStatusCount("PENDING");
  const failed = getStatusCount("FAILED");

  const chartData = emailStatuses
    .filter((item) => item?.emailStatus)
    .map((item) => ({
      status: item.emailStatus,
      total: getCount(item),
      fill: `var(--color-${item.emailStatus})`,
    }))
    .filter((item) => item.total > 0);

  const totalRecipients = Number(data?.totalRecipients ?? 0);
  const totalAnnouncements = Number(data?.totalAnnouncements ?? 0);

  const deliveryRate =
    totalRecipients > 0 ? Math.min((sent / totalRecipients) * 100, 100) : 0;

  const indicators = [
    {
      label: "Enviados",
      value: sent,
      icon: Send,
      color: "text-emerald-500",
    },
    {
      label: "Pendentes",
      value: pending,
      icon: Clock,
      color: "text-amber-500",
    },
    {
      label: "Falhas",
      value: failed,
      icon: AlertCircle,
      color: "text-rose-500",
    },
  ];

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Entregabilidade dos comunicados</CardTitle>
        </CardHeader>

        <CardContent>
          {totalRecipients === 0 ? (
            <DashboardEmptyState message="Ainda não existem destinatários registrados." />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border p-4">
                  <Mail className="mb-2 size-5 text-muted-foreground" />

                  <p className="text-2xl font-bold">
                    {totalAnnouncements.toLocaleString("pt-BR")}
                  </p>

                  <p className="text-xs text-muted-foreground">Comunicados</p>
                </div>

                <div className="rounded-xl border p-4">
                  <Send className="mb-2 size-5 text-muted-foreground" />

                  <p className="text-2xl font-bold">
                    {totalRecipients.toLocaleString("pt-BR")}
                  </p>

                  <p className="text-xs text-muted-foreground">Destinatários</p>
                </div>
              </div>

              <div className="my-5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Taxa de envio concluído
                  </span>

                  <span className="text-sm font-semibold">
                    {deliveryRate.toFixed(1)}%
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{ width: `${deliveryRate}%` }}
                  />
                </div>
              </div>

              {chartData.length === 0 ? (
                <DashboardEmptyState message="Não existem dados de entregabilidade." />
              ) : (
                <ChartContainer
                  config={emailConfig}
                  className="mx-auto h-[200px] w-full"
                >
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="total"
                      nameKey="status"
                      innerRadius={50}
                      outerRadius={85}
                      paddingAngle={4}
                    >
                      {chartData.map((item) => (
                        <Cell key={item.status} fill={item.fill} />
                      ))}
                    </Pie>

                    <ChartTooltip content={<ChartTooltipContent />} />

                    <ChartLegend content={<ChartLegendContent />} />
                  </PieChart>
                </ChartContainer>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Resumo dos envios</CardTitle>
        </CardHeader>

        <CardContent className="space-y-5">
          {indicators.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="flex items-center justify-between gap-4 rounded-lg border p-4"
              >
                <div className="flex items-center gap-3">
                  <Icon className={`size-5 ${item.color}`} />

                  <span className="text-sm font-medium">{item.label}</span>
                </div>

                <Badge variant="secondary">
                  {item.value.toLocaleString("pt-BR")}
                </Badge>
              </div>
            );
          })}

          <div className="border-t pt-4">
            <p className="text-xs text-muted-foreground">
              Total de destinatários registrados
            </p>

            <p className="text-xl font-bold">
              {totalRecipients.toLocaleString("pt-BR")}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
