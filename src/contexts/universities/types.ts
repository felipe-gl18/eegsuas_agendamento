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

export type UniversityStatus = "PENDING" | "VERIFIED" | "REJECTED";
export type UniversityType = "PUBLIC" | "PRIVATE";

/** Item de GET /universities. */
export interface UniversityListItem {
  id: string;
  name: string;
  acronym: string;
  email: string;
  cnpj: string;
  type: string;
  status: UniversityStatus;
  institutionalBondUrl: string | null;
}

/** Detalhes de GET /universities/:id. */
export interface UniversityDetails extends UniversityListItem {
  createdAt: string;
  updatedAt: string;
}

/** Representante vinculado à universidade. */
export interface UniversityRepresentative {
  id: string;
  userId: string;
  universityId: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

/* -------------------------------------------------------------------------- */
/*  Convites                                                                   */
/* -------------------------------------------------------------------------- */

export type InvitationStatus = "PENDING" | "USED" | "EXPIRED" | "REVOKED";

/** Motivo pelo qual um link de convite não pode ser usado. */
export type InvitationInvalidReason =
  | "NOT_FOUND"
  | "USED"
  | "EXPIRED"
  | "REVOKED";

/** Item de GET /universities/invitations (admin). */
export interface UniversityInvitation {
  id: string;
  email: string;
  universityName: string | null;
  expiresAt: string;
  usedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
  universityId: string | null;
  status: InvitationStatus;
}

/** Resposta de POST /universities/invitations. O link só vem nesta resposta. */
export interface CreatedUniversityInvitation {
  id: string;
  email: string;
  universityName: string | null;
  expiresAt: string;
  link: string;
}

/** Resposta de GET /universities/invitations/validate (pública). */
export type InvitationValidation =
  | {
      valid: true;
      email: string;
      universityName: string | null;
      expiresAt: string;
    }
  | {
      valid: false;
      reason: InvitationInvalidReason;
    };

/** Resposta de POST /universities (cadastro via convite). */
export interface RegisterUniversityResult {
  id: string;
  name: string;
  acronym: string;
  status: UniversityStatus;
  /** Observações da validação do termo (ex.: motivos de revisão manual). */
  reasons: string[];
}

/* -------------------------------------------------------------------------- */
/*  DTOs                                                                       */
/* -------------------------------------------------------------------------- */

/** Dados necessários para adicionar um representante. */
export interface AddUniversityRepresentativeDTO {
  userId: string;
}

/** Dados necessários para atualizar o status da universidade. */
export interface UpdateUniversityStatusDTO {
  status: UniversityStatus;
}

/** Dados para o admin gerar um convite. */
export interface CreateUniversityInvitationDTO {
  email: string;
  universityName?: string;
  /** Validade do link em dias (1–30). Padrão no backend: 7. */
  expiresInDays?: number;
}

/**
 * Dados do cadastro público. O e-mail NÃO é enviado: o backend usa
 * o e-mail do convite.
 */
export interface RegisterUniversityDTO {
  /** Token presente na URL do convite. */
  token: string;
  name: string;
  acronym: string;
  cnpj: string;
  type: UniversityType;
  /** Termo de vínculo institucional em PDF (máx. 5 MB). */
  document: File;
}

/* -------------------------------------------------------------------------- */
/*  Contexto                                                                   */
/* -------------------------------------------------------------------------- */

export interface UniversityContextData {
  // State
  universities: UniversityListItem[];
  currentUniversity: UniversityDetails | null;

  representatives: UniversityRepresentative[];
  invitations: UniversityInvitation[];

  isLoading: boolean;
  isLoadingRepresentatives: boolean;
  isLoadingInvitations: boolean;
  isSubmitting: boolean;

  error: string | null;

  // Universities
  fetchUniversities: () => Promise<void>;
  fetchUniversityById: (id: string) => Promise<UniversityDetails>;

  // Representatives
  fetchRepresentatives: (universityId: string) => Promise<void>;

  addRepresentative: (
    universityId: string,
    data: AddUniversityRepresentativeDTO,
  ) => Promise<UniversityRepresentative>;

  removeRepresentative: (universityId: string, userId: string) => Promise<void>;

  // Status
  updateStatus: (
    universityId: string,
    data: UpdateUniversityStatusDTO,
  ) => Promise<UniversityDetails>;

  // Invitations (admin)
  fetchInvitations: () => Promise<void>;

  createInvitation: (
    data: CreateUniversityInvitationDTO,
  ) => Promise<CreatedUniversityInvitation>;

  revokeInvitation: (invitationId: string) => Promise<void>;

  // Invitations (público)
  validateInvitation: (token: string) => Promise<InvitationValidation>;

  registerUniversity: (
    data: RegisterUniversityDTO,
  ) => Promise<RegisterUniversityResult>;

  // Utilities
  setCurrentUniversity: (university: UniversityDetails | null) => void;

  clearError: () => void;
}
