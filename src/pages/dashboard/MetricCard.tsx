import type { LucideIcon } from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";

interface MetricCardProps {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  color?: string;
}

export function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  color = "text-primary",
}: MetricCardProps) {
  const formattedValue = Number.isFinite(value)
    ? value.toLocaleString("pt-BR")
    : "0";

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>

        <div className="rounded-lg bg-muted p-2">
          <Icon className={`size-5 ${color}`} />
        </div>
      </CardHeader>

      <CardContent>
        <div className="text-2xl font-bold tracking-tight tabular-nums">
          {formattedValue}
        </div>

        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}
