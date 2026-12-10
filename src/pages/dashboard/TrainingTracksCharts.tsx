import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";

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

import type {
  TrainingTracksMetrics,
  EnrollmentsMetrics,
} from "../../contexts/dashboard/types";

import { DashboardEmptyState } from "./DashboardEmptyState";

const statusConfig = {
  NOT_STARTED: {
    label: "Não iniciadas",
    color: "var(--chart-1)",
  },
  IN_PROGRESS: {
    label: "Em andamento",
    color: "var(--chart-2)",
  },
  COMPLETED: {
    label: "Concluídas",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

const enrollmentConfig = {
  total: {
    label: "Matrículas",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

interface TrainingTracksChartsProps {
  tracks: TrainingTracksMetrics;
  enrollments: EnrollmentsMetrics;
}

export function TrainingTracksCharts({
  tracks,
  enrollments,
}: TrainingTracksChartsProps) {
  // Distribuição das formações por status
  const statusData = (tracks?.byStatus ?? []).map((item) => ({
    status: item.status,
    total: item.total ?? 0,
    fill: `var(--color-${item.status})`,
  }));

  // Distribuição de matrículas por formação
  const enrollmentData = (enrollments?.byTrainingTrack ?? []).map((item) => ({
    name: item.trainingTrackId
      ? item.trainingTrackId.slice(0, 8)
      : "Não identificada",
    total: item._count?.id ?? 0,
  }));

  const hasStatus = statusData.some((item) => item.total > 0);

  const hasEnrollments = enrollmentData.some((item) => item.total > 0);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Status das formações */}
      <Card>
        <CardHeader>
          <CardTitle>Status das formações</CardTitle>
        </CardHeader>

        <CardContent>
          {!hasStatus ? (
            <DashboardEmptyState />
          ) : (
            <ChartContainer
              config={statusConfig}
              className="mx-auto h-[280px] w-full"
            >
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="total"
                  nameKey="status"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={4}
                >
                  {statusData.map((item) => (
                    <Cell key={item.status} fill={item.fill} />
                  ))}
                </Pie>

                <ChartTooltip content={<ChartTooltipContent />} />

                <ChartLegend content={<ChartLegendContent />} />
              </PieChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      {/* Matrículas por formação */}
      <Card>
        <CardHeader>
          <CardTitle>Matrículas por formação</CardTitle>
        </CardHeader>

        <CardContent>
          {!hasEnrollments ? (
            <DashboardEmptyState />
          ) : (
            <ChartContainer
              config={enrollmentConfig}
              className="h-[280px] w-full"
            >
              <BarChart
                data={enrollmentData}
                layout="vertical"
                margin={{ left: 10, right: 20 }}
              >
                <CartesianGrid horizontal={false} />

                <XAxis type="number" allowDecimals={false} hide />

                <YAxis
                  type="category"
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  width={85}
                />

                <ChartTooltip content={<ChartTooltipContent />} />

                <Bar
                  dataKey="total"
                  fill="var(--color-total)"
                  radius={[0, 5, 5, 0]}
                />
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
