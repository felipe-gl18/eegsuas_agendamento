import { RadialBar, RadialBarChart } from "recharts";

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

import type { AttendanceMetrics } from "../../contexts/dashboard/types";

import { DashboardEmptyState } from "./DashboardEmptyState";

const attendanceConfig = {
  presence: {
    label: "Presença",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

interface AttendanceChartProps {
  data: AttendanceMetrics;
}

export function AttendanceChart({ data }: AttendanceChartProps) {
  const chartData = [
    {
      name: "Presença",
      presence: data.attendanceRate,
      fill: "var(--color-presence)",
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Indicadores de frequência</CardTitle>
      </CardHeader>

      <CardContent>
        {data.total === 0 ? (
          <DashboardEmptyState message="Ainda não existem registros de frequência." />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 md:items-center">
            <div className="relative">
              <ChartContainer
                config={attendanceConfig}
                className="mx-auto h-[240px] w-full"
              >
                <RadialBarChart
                  data={chartData}
                  startAngle={90}
                  endAngle={-270}
                  innerRadius="70%"
                  outerRadius="100%"
                >
                  <RadialBar dataKey="presence" background cornerRadius={10} />

                  <ChartTooltip content={<ChartTooltipContent />} />
                </RadialBarChart>
              </ChartContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold">
                  {data.attendanceRate}%
                </span>

                <span className="text-xs text-muted-foreground">Presença</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border p-4">
                <p className="text-sm text-muted-foreground">Presentes</p>

                <p className="mt-2 text-2xl font-bold text-emerald-500">
                  {data.present.toLocaleString("pt-BR")}
                </p>
              </div>

              <div className="rounded-xl border p-4">
                <p className="text-sm text-muted-foreground">Ausentes</p>

                <p className="mt-2 text-2xl font-bold text-rose-500">
                  {data.absent.toLocaleString("pt-BR")}
                </p>
              </div>

              <div className="col-span-2 rounded-xl border p-4">
                <p className="text-sm text-muted-foreground">
                  Total de registros
                </p>

                <p className="mt-2 text-2xl font-bold">
                  {data.total.toLocaleString("pt-BR")}
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
