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

import type { UsersMetrics } from "../../contexts/dashboard/types";

import { DashboardEmptyState } from "./DashboardEmptyState";

const roleConfig = {
  ADMIN: {
    label: "Administradores",
    color: "var(--chart-1)",
  },
  USER: {
    label: "Usuários",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

const groupConfig = {
  total: {
    label: "Usuários",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

interface UsersChartsProps {
  data: UsersMetrics;
}

export function UsersCharts({ data }: UsersChartsProps) {
  const roleData = (data?.byRole ?? []).map((item) => ({
    role: item.role,
    total: item._count?.id ?? 0,
    fill: item.role === "ADMIN" ? "var(--color-ADMIN)" : "var(--color-USER)",
  }));

  const occupationData = (data?.byOccupation ?? []).map((item) => ({
    name: item.occupation || "Não identificada",
    total: item.total ?? 0,
  }));

  const unityData = (data?.byUnity ?? []).map((item) => ({
    name: item.acronym || item.unity || "Não identificada",
    fullName: item.unity || "Não identificada",
    total: item.total ?? 0,
  }));

  const hasRoles = roleData.some((item) => item.total > 0);
  const hasOccupations = occupationData.some((item) => item.total > 0);
  const hasUnities = unityData.some((item) => item.total > 0);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Usuários por perfil</CardTitle>
        </CardHeader>

        <CardContent>
          {!hasRoles ? (
            <DashboardEmptyState />
          ) : (
            <ChartContainer
              config={roleConfig}
              className="mx-auto h-[280px] w-full"
            >
              <PieChart>
                <Pie
                  data={roleData}
                  dataKey="total"
                  nameKey="role"
                  innerRadius={65}
                  outerRadius={100}
                  paddingAngle={4}
                >
                  {roleData.map((item) => (
                    <Cell key={item.role} fill={item.fill} />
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
          <CardTitle>Usuários por ocupação</CardTitle>
        </CardHeader>

        <CardContent>
          {!hasOccupations ? (
            <DashboardEmptyState />
          ) : (
            <ChartContainer config={groupConfig} className="h-[280px] w-full">
              <BarChart
                data={occupationData}
                layout="vertical"
                margin={{ left: 10, right: 20 }}
              >
                <CartesianGrid horizontal={false} />

                <XAxis type="number" hide />

                <YAxis
                  type="category"
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  width={110}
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

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Distribuição por unidade</CardTitle>
        </CardHeader>

        <CardContent>
          {!hasUnities ? (
            <DashboardEmptyState />
          ) : (
            <ChartContainer config={groupConfig} className="h-[320px] w-full">
              <BarChart data={unityData}>
                <CartesianGrid vertical={false} />

                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                  angle={-25}
                  textAnchor="end"
                  height={65}
                />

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
