import {
  Users,
  GraduationCap,
  Building2,
  ClipboardList,
  FileText,
  Clock,
  BookOpen,
} from "lucide-react";

import type { DashboardOverview as Overview } from "../../contexts/dashboard/types";

import { MetricCard } from "./MetricCard";

interface DashboardOverviewProps {
  data: Overview;
}

export function DashboardOverview({ data }: DashboardOverviewProps) {
  const metrics = [
    {
      title: "Usuários",
      value: data.users,
      description: "Usuários cadastrados",
      icon: Users,
      color: "text-blue-500",
    },
    {
      title: "Universidades",
      value: data.universities,
      description: "Instituições cadastradas",
      icon: Building2,
      color: "text-violet-500",
    },
    {
      title: "Formações",
      value: data.trainingTracks,
      description: "Formações cadastradas",
      icon: GraduationCap,
      color: "text-emerald-500",
    },
    {
      title: "Matrículas",
      value: data.enrollments,
      description: "Matrículas realizadas",
      icon: ClipboardList,
      color: "text-orange-500",
    },
    {
      title: "Relatórios",
      value: data.reports,
      description: "Relatórios registrados",
      icon: FileText,
      color: "text-cyan-500",
    },
    {
      title: "Universidades pendentes",
      value: data.pendingUniversities,
      description: "Aguardando verificação",
      icon: Clock,
      color: "text-amber-500",
    },
    {
      title: "Solicitações pendentes",
      value: data.pendingUploadRequests,
      description: "Aguardando análise",
      icon: BookOpen,
      color: "text-rose-500",
    },
  ].map((metric) => ({
    ...metric,
    value: Number.isFinite(metric.value) ? metric.value : 0,
  }));

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => (
        <MetricCard key={metric.title} {...metric} />
      ))}
    </div>
  );
}
