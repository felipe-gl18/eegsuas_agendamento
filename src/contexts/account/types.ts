/* -------------------------------------------------------------------------- */
/*  Entidades                                                                  */
/* -------------------------------------------------------------------------- */

export type UserRole = "SUPER_ADMIN" | "ADMIN" | "USER";

/** Resposta de GET /account (e PATCH /account). */
export interface AccountProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  occupation: {
    id: string;
    name: string;
  };
  unity: {
    id: string;
    name: string;
    acronym: string | null;
  };
  /** Nulo quando o usuário não está vinculado a nenhuma universidade. */
  university: {
    id: string;
    name: string;
    acronym: string;
  } | null;
}

/** Resposta de PATCH /account/password e DELETE /account. */
export interface AccountMessage {
  message: string;
}

/* -------------------------------------------------------------------------- */
/*  DTOs                                                                       */
/* -------------------------------------------------------------------------- */

/** Dados editáveis do perfil. Todos opcionais: só o que mudou é enviado. */
export interface UpdateProfileDTO {
  name?: string;
  email?: string;
  occupationId?: string;
  unityId?: string;
}

/** Dados para trocar a senha. */
export interface ChangePasswordDTO {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

/** Dados para excluir a conta (confirmação por senha). */
export interface DeleteAccountDTO {
  password: string;
}

/* -------------------------------------------------------------------------- */
/*  Contexto                                                                   */
/* -------------------------------------------------------------------------- */

export interface AccountContextData {
  // State
  profile: AccountProfile | null;

  isLoading: boolean;
  isSubmitting: boolean;

  error: string | null;

  // Profile
  fetchProfile: () => Promise<void>;

  updateProfile: (data: UpdateProfileDTO) => Promise<AccountProfile>;

  // Password
  changePassword: (data: ChangePasswordDTO) => Promise<AccountMessage>;

  // Delete account
  deleteAccount: (data: DeleteAccountDTO) => Promise<AccountMessage>;

  // Utilities
  setProfile: (profile: AccountProfile | null) => void;

  clearError: () => void;
}
