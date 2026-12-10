import { CalendarDays } from "lucide-react";

import type { DashboardPeriod } from "../../contexts/dashboard/types";

import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";

interface DashboardFiltersProps {
  period: DashboardPeriod;
  onChange: (period: DashboardPeriod) => void;
}

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function DashboardFilters({ period, onChange }: DashboardFiltersProps) {
  function applyPreset(preset: "30" | "90" | "365" | "all") {
    if (preset === "all") {
      onChange({});
      return;
    }

    const end = new Date();
    const start = new Date();

    start.setDate(start.getDate() - Number(preset));

    onChange({
      startDate: formatDate(start),
      endDate: formatDate(end),
    });
  }

  function handleStartDateChange(value: string) {
    onChange({
      ...period,
      startDate: value || undefined,
    });
  }

  function handleEndDateChange(value: string) {
    onChange({
      ...period,
      endDate: value || undefined,
    });
  }

  const invalidPeriod =
    !!period.startDate && !!period.endDate && period.startDate > period.endDate;

  return (
    <div className="flex flex-col gap-4 rounded-xl border bg-card p-4">
      <div className="flex items-center gap-2">
        <CalendarDays className="size-4 text-muted-foreground" />

        <span className="text-sm font-medium">Período de análise</span>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="dashboard-start-date"
            className="text-xs text-muted-foreground"
          >
            Data inicial
          </label>

          <Input
            id="dashboard-start-date"
            type="date"
            value={period.startDate ?? ""}
            max={period.endDate}
            onChange={(event) => handleStartDateChange(event.target.value)}
            className="w-full sm:w-40"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="dashboard-end-date"
            className="text-xs text-muted-foreground"
          >
            Data final
          </label>

          <Input
            id="dashboard-end-date"
            type="date"
            value={period.endDate ?? ""}
            min={period.startDate}
            onChange={(event) => handleEndDateChange(event.target.value)}
            className="w-full sm:w-40"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => applyPreset("30")}>
            30 dias
          </Button>

          <Button size="sm" variant="outline" onClick={() => applyPreset("90")}>
            90 dias
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={() => applyPreset("365")}
          >
            1 ano
          </Button>

          <Button size="sm" variant="ghost" onClick={() => applyPreset("all")}>
            Todo período
          </Button>
        </div>
      </div>

      {invalidPeriod && (
        <p className="text-sm text-destructive">
          A data inicial não pode ser posterior à data final.
        </p>
      )}
    </div>
  );
}
