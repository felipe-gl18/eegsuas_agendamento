/* -------------------------------------------------------------------------- */
/*  Paginação                                                                  */
/* -------------------------------------------------------------------------- */

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
}

/* -------------------------------------------------------------------------- */
/*  Entidades                                                                  */
/* -------------------------------------------------------------------------- */

export interface TrainerUser {
  id: string;
  name: string;
  email: string;
  occupation: { name: string };
  unity: { name: string; acronym: string | null };
}

export interface TrainingTrackTrainer {
  id: string;
  userId: string;
  trainingTrackId: string;
  createdAt: string;
  user: TrainerUser;
}

export interface TrainingSession {
  id: string;
  trainingModuleId: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
}

/** Compatível com o model TrainingModule do Prisma. */
export interface TrainingModule {
  id: string;
  trainingTrackId: string;
  name: string;
  order: number;
  workloadHours: number;
  competencies: string[];
  createdAt: string;
  updatedAt: string;
  sessions?: TrainingSession[];
}

/** Campos básicos da formação. */
export interface TrainingTrack {
  id: string;
  axisId: string;
  name: string;
  description: string;
  workloadHours: number;
  status: TrainingTrackStatus;
  createdAt: string;
  updatedAt: string;
  axis?: TrainingAxis;
}

export type TrainingTrackStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";

/** Eixo de formação. */
export interface TrainingAxis {
  id: string;
  name: string;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface TrainingTrackListItem extends TrainingTrack {
  _count: {
    modules: number;
  };
}

export interface TrainingTrackDetails extends TrainingTrack {
  modules: TrainingModule[];
}

/* -------------------------------------------------------------------------- */
/*  DTOs                                                                       */
/* -------------------------------------------------------------------------- */

export interface AddTrainingTrackTrainerDTO {
  userId: string;
}

export interface CreateTrainingTrackDTO {
  axisId: string;
  name: string;
  description: string;
  workloadHours: number;
}

export type UpdateTrainingTrackDTO = Partial<CreateTrainingTrackDTO>;

/**
 * Compatível com CreateTrainingModuleDto do NestJS.
 * A API aceita competencies opcionalmente e assume [] quando omitido.
 */
export interface CreateTrainingModuleDTO {
  name: string;
  workloadHours: number;
  competencies?: string[];
  order?: number;
}

export type UpdateTrainingModuleDTO = Partial<CreateTrainingModuleDTO>;

/* -------------------------------------------------------------------------- */
/*  Contexto                                                                   */
/* -------------------------------------------------------------------------- */

export interface FetchFormationOptions {
  /**
   * Recarrega os dados sem ativar o loading principal.
   * Útil depois de criar, editar ou excluir módulos.
   */
  silent?: boolean;
}

export interface FormationsContextData {
  // Estado
  formations: TrainingTrackListItem[];
  meta: PaginationMeta | null;
  currentFormation: TrainingTrackDetails | null;
  trainers: TrainingTrackTrainer[];

  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;

  // Formações
  fetchFormations: (params?: PaginationParams) => Promise<void>;

  fetchFormationById: (
    id: string,
    options?: FetchFormationOptions,
  ) => Promise<TrainingTrackDetails>;

  createFormation: (data: CreateTrainingTrackDTO) => Promise<TrainingTrack>;

  updateFormation: (
    id: string,
    data: UpdateTrainingTrackDTO,
  ) => Promise<TrainingTrack>;

  deleteFormation: (id: string) => Promise<void>;

  // Formadores
  fetchTrainers: (formationId: string) => Promise<void>;

  addTrainer: (
    formationId: string,
    data: AddTrainingTrackTrainerDTO,
  ) => Promise<TrainingTrackTrainer>;

  removeTrainer: (formationId: string, userId: string) => Promise<void>;

  // Módulos
  createModule: (
    formationId: string,
    data: CreateTrainingModuleDTO,
  ) => Promise<TrainingModule>;

  updateModule: (
    formationId: string,
    moduleId: string,
    data: UpdateTrainingModuleDTO,
  ) => Promise<TrainingModule>;

  deleteModule: (formationId: string, moduleId: string) => Promise<void>;

  // Utilitários
  setCurrentFormation: (formation: TrainingTrackDetails | null) => void;

  clearError: () => void;
}
