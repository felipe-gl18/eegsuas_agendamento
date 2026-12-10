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

/** Item de GET /unities. */
export interface UnityListItem {
  id: string;
  name: string;
  acronym: string | null;
}

/** Detalhes de GET /unities/:id. */
export interface UnityDetails extends UnityListItem {
  policy: string;
  _count: {
    users: number;
    consultants: number;
  };
}

/** Pessoa pertencente à unidade. GET /unities/:id/members. */
export interface UnityMember {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "USER";
  occupation: {
    name: string;
  };
  createdAt: string;
}

/** Consultor vinculado à unidade. GET /unities/:id/consultants. */
export interface UnityConsultant {
  id: string;
  userId: string;
  unityId: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    occupation: {
      name: string;
    };
  };
}

/* -------------------------------------------------------------------------- */
/*  DTOs                                                                       */
/* -------------------------------------------------------------------------- */

/** Dados necessários para adicionar um consultor à unidade. */
export interface AddUnityConsultantDTO {
  userId: string;
}

/* -------------------------------------------------------------------------- */
/*  Contexto                                                                   */
/* -------------------------------------------------------------------------- */

export interface UnityContextData {
  // State
  unities: UnityListItem[];
  currentUnity: UnityDetails | null;

  members: UnityMember[];
  membersMeta: PaginationMeta | null;

  consultants: UnityConsultant[];

  isLoading: boolean;
  isLoadingMembers: boolean;
  isLoadingConsultants: boolean;
  isSubmitting: boolean;

  error: string | null;

  // Unities
  fetchUnities: () => Promise<void>;
  fetchUnityById: (id: string) => Promise<UnityDetails>;

  // Members
  fetchMembers: (unityId: string, params?: PaginationParams) => Promise<void>;

  // Consultants
  fetchConsultants: (unityId: string) => Promise<void>;

  addConsultant: (
    unityId: string,
    data: AddUnityConsultantDTO,
  ) => Promise<UnityConsultant>;

  removeConsultant: (unityId: string, userId: string) => Promise<void>;

  // Utilities
  setCurrentUnity: (unity: UnityDetails | null) => void;

  clearError: () => void;
}
