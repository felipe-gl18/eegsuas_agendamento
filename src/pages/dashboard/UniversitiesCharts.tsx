import {
  Pie,
  PieChart,
  Cell,
  Bar,
  BarChart,
  CartesianGrid,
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

import type { UniversitiesMetrics } from "../../contexts/dashboard/types";

import { DashboardEmptyState } from "./DashboardEmptyState";

const typeConfig = {
  PUBLIC: {
    label: "Públicas",
    color: "var(--chart-1)",
  },
  PRIVATE: {
    label: "Privadas",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

const statusConfig = {
  total: {
    label: "Universidades",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

interface UniversitiesChartsProps {
  data: UniversitiesMetrics;
}

export function UniversitiesCharts({ data }: UniversitiesChartsProps) {
  const typeData = data.byType.map((item) => ({
    type: item.type,
    total: item.total,
    fill:
      item.type === "PUBLIC" ? "var(--color-PUBLIC)" : "var(--color-PRIVATE)",
  }));

  const statusData = data.byStatus.map((item) => ({
    status: item.status,
    total: item.total,
  }));

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Universidades por categoria</CardTitle>
        </CardHeader>

        <CardContent>
          {typeData.length === 0 ? (
            <DashboardEmptyState />
          ) : (
            <ChartContainer
              config={typeConfig}
              className="mx-auto h-[280px] w-full"
            >
              <PieChart>
                <Pie
                  data={typeData}
                  dataKey="total"
                  nameKey="type"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={4}
                >
                  {typeData.map((item) => (
                    <Cell key={item.type} fill={item.fill} />
                  ))}
                </Pie>

                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
              </PieChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Situação das universidades</CardTitle>
        </CardHeader>

        <CardContent>
          {statusData.length === 0 ? (
            <DashboardEmptyState />
          ) : (
            <ChartContainer config={statusConfig} className="h-[280px] w-full">
              <BarChart data={statusData}>
                <CartesianGrid vertical={false} />

                <XAxis dataKey="status" tickLine={false} axisLine={false} />

                <YAxis
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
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
    </div>
  );
}
