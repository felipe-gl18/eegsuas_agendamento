import { ChartNoAxesColumn } from "lucide-react";

interface DashboardEmptyStateProps {
  message?: string;
}

export function DashboardEmptyState({
  message = "Não existem dados disponíveis para este período.",
}: DashboardEmptyStateProps) {
  return (
    <div className="flex min-h-52 flex-col items-center justify-center gap-3 rounded-lg border border-dashed bg-muted/20 p-6 text-center">
      <div className="rounded-full bg-muted p-3">
        <ChartNoAxesColumn className="size-6 text-muted-foreground" />
      </div>

      <p className="max-w-sm text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
