/* -------------------------------------------------------------------------- */
/*  Conteúdo da planilha (espelha training-plan-import.types.ts do backend)    */
/* -------------------------------------------------------------------------- */

export type TrainingPlanImportStatus =
  | "PROCESSING"
  | "READY_FOR_PREVIEW"
  | "INVALID"
  | "CONFIRMED";

export interface PlanSession {
  startDate: string;
  endDate: string;
}

export interface PlanModule {
  order: number;
  name: string;
  workloadHours: number;
  competencies: string[];
  sessions: PlanSession[];
}

export interface PlanTrack {
  name: string;
  description: string;
  sourceRow: number;
  modules: PlanModule[];
}

export interface PlanAxis {
  name: string;
  tracks: PlanTrack[];
}

export interface TrainingPlanData {
  axes: PlanAxis[];
}

export interface PlanError {
  row: number | null;
  column: string | null;
  message: string;
}

export interface PlanSummary {
  axes: number;
  newAxes: number;
  tracks: number;
  modules: number;
  sessions: number;
  totalWorkloadHours: number;
  errorCount: number;
}

/* -------------------------------------------------------------------------- */
/*  Entidades                                                                  */
/* -------------------------------------------------------------------------- */

/** Item da listagem (o backend não envia data nem errors na lista). */
export interface TrainingTracksImportListItem {
  id: string;
  fileName: string;
  status: TrainingPlanImportStatus;
  summary: PlanSummary | null;
  createdAt: string;
  updatedAt: string;
}

/** Importação completa, com a prévia (data) e os erros de validação. */
export interface TrainingTracksImport extends TrainingTracksImportListItem {
  data: TrainingPlanData | null;
  errors: PlanError[] | null;
}

/* -------------------------------------------------------------------------- */
/*  Paginação                                                                  */
/* -------------------------------------------------------------------------- */

export interface FetchImportsParams {
  page?: number;
  limit?: number;
}

// Ajuste para o formato real devolvido por toPaginated() no backend.
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

/* -------------------------------------------------------------------------- */
/*  Contexto                                                                   */
/* -------------------------------------------------------------------------- */

export interface TrainingTracksImportContextData {
  // Estado
  imports: TrainingTracksImportListItem[];
  meta: PaginatedResponse<TrainingTracksImportListItem>["meta"] | null;
  currentImport: TrainingTracksImport | null;

  isLoading: boolean;
  isLoadingDetails: boolean;
  isSubmitting: boolean;
  error: string | null;

  // Importações
  fetchImports: (params?: FetchImportsParams) => Promise<void>;
  fetchImportById: (id: string) => Promise<TrainingTracksImport>;

  /** Envia o .xlsx. Retorna a importação com status READY_FOR_PREVIEW ou INVALID. */
  uploadPlan: (file: File) => Promise<TrainingTracksImport>;

  /** Grava de fato as formações. Só funciona se o status for READY_FOR_PREVIEW. */
  confirmImport: (id: string) => Promise<TrainingTracksImport>;

  deleteImport: (id: string) => Promise<void>;

  /** Baixa o modelo de planilha (.xlsx). */
  downloadTemplate: () => Promise<void>;

  // Utilitários
  setCurrentImport: (value: TrainingTracksImport | null) => void;
  clearError: () => void;
}
