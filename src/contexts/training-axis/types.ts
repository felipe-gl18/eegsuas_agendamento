/* -------------------------------------------------------------------------- */
/*  DTOs                                                                       */
/* -------------------------------------------------------------------------- */

export interface CreateTrainingAxisDto {
  name: string;
  order?: number;
}

export interface UpdateTrainingAxisDto {
  name?: string;
  order?: number;
}

/* -------------------------------------------------------------------------- */
/*  Entidades                                                                  */
/* -------------------------------------------------------------------------- */

/** Quantidade de relacionamentos retornados pelo Prisma. */
export interface TrainingAxisCount {
  trainingTracks: number;
}

/** Item da listagem de eixos. */
export interface TrainingAxisEntity {
  id: string;
  name: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

/** Item da listagem de eixos. */
export interface TrainingAxis extends TrainingAxisEntity {
  _count: TrainingAxisCount;
}

/** Representação resumida de uma trilha vinculada ao eixo. */
export interface TrainingAxisTrack {
  id: string;
  axisId: string;
  name: string;
  description: string;
  workloadHours: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

/** Detalhes de um eixo específico, incluindo suas trilhas. */
export interface TrainingAxisDetails {
  id: string;
  name: string;
  order: number;
  createdAt: string;
  updatedAt: string;
  trainingTracks: TrainingAxisTrack[];
}

/* -------------------------------------------------------------------------- */
/*  Contexto                                                                   */
/* -------------------------------------------------------------------------- */

export interface TrainingAxisContextData {
  // Estado
  axes: TrainingAxis[];
  currentAxis: TrainingAxisDetails | null;

  isLoading: boolean;
  isLoadingDetails: boolean;
  isSubmitting: boolean;
  error: string | null;

  // Eixos
  fetchAxes: () => Promise<void>;

  fetchAxisById: (id: string) => Promise<TrainingAxisDetails>;

  createAxis: (dto: CreateTrainingAxisDto) => Promise<TrainingAxisEntity>;

  updateAxis: (
    id: string,
    dto: UpdateTrainingAxisDto,
  ) => Promise<TrainingAxisEntity>;

  deleteAxis: (id: string) => Promise<void>;

  // Utilitários
  setCurrentAxis: (axis: TrainingAxisDetails | null) => void;

  clearError: () => void;
}
