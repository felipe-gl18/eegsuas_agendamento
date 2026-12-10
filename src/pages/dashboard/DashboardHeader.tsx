import { BarChart3, RefreshCw } from "lucide-react";
import { Button } from "../../components/ui/button";

interface DashboardHeaderProps {
  isLoading: boolean;
  onRefresh: () => void;
}

export function DashboardHeader({
  isLoading,
  onRefresh,
}: DashboardHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <BarChart3 className="size-6 text-primary" />
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        </div>

        <p className="text-sm text-muted-foreground">
          Visão geral e indicadores da plataforma.
        </p>
      </div>

      <Button variant="outline" onClick={onRefresh} disabled={isLoading}>
        <RefreshCw
          className={`mr-2 size-4 ${isLoading ? "animate-spin" : ""}`}
        />
        Atualizar dados
      </Button>
    </div>
  );
}
