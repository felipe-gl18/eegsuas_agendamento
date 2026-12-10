export type TalentStatus = "DRAFT" | "ACTIVE" | "INACTIVE";

export type WorkModality = "ONSITE" | "REMOTE" | "HYBRID";

export type SkillLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT";

// --------------------------------------------------------------------------
// Entidades (formato retornado pela API)
// --------------------------------------------------------------------------

export interface TalentSkill {
  id: string;
  profileId: string;
  name: string;
  level: SkillLevel;
}

export interface TalentExperience {
  id: string;
  profileId: string;
  company: string;
  role: string;
  description: string | null;
  startDate: string;
  endDate: string | null; // null = experiência atual
}

export interface TalentEducation {
  id: string;
  profileId: string;
  institution: string;
  course: string;
  degree: string | null;
  startDate: string | null;
  endDate: string | null;
}

export interface TalentProfileUser {
  id: string;
  name: string;
  email: string;
}

export interface TalentProfile {
  id: string;
  userId: string;
  user: TalentProfileUser;

  // URL assinada gerada pela API (expira). Nunca é enviada de volta.
  photoUrl: string | null;
  photoMimeType: string | null;

  headline: string | null;
  bio: string | null;
  city: string | null;
  state: string | null;

  phone: string | null;
  linkedinUrl: string | null;
  lattesUrl: string | null;
  portfolioUrl: string | null;

  status: TalentStatus;
  availableForRelocation: boolean;
  workModality: WorkModality | null;
  isPublic: boolean;

  skills: TalentSkill[];
  experiences: TalentExperience[];
  educations: TalentEducation[];

  createdAt: string;
  updatedAt: string;
}

// --------------------------------------------------------------------------
// Paginação
// --------------------------------------------------------------------------

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface TalentProfilesQuery {
  page?: number;
  limit?: number;
  search?: string;
}

// --------------------------------------------------------------------------
// Payloads (espelham os DTOs do backend)
// --------------------------------------------------------------------------

export interface TalentProfileInput {
  headline?: string | null;
  bio?: string | null;
  city?: string | null;
  state?: string | null;
  phone?: string | null;
  linkedinUrl?: string | null;
  lattesUrl?: string | null;
  portfolioUrl?: string | null;
  status?: TalentStatus;
  availableForRelocation?: boolean;
  workModality?: WorkModality | null;
  isPublic?: boolean;
}

export interface TalentSkillInput {
  name: string;
  level?: SkillLevel;
}

export interface TalentExperienceInput {
  company: string;
  role: string;
  description?: string;
  startDate: string;
  endDate?: string | null;
}

export interface TalentEducationInput {
  institution: string;
  course: string;
  degree?: string;
  startDate?: string | null;
  endDate?: string | null;
}

// --------------------------------------------------------------------------
// Contexto
// --------------------------------------------------------------------------

export interface TalentBankContextData {
  // Meu perfil
  myProfile: TalentProfile | null;
  hasLoadedMyProfile: boolean;

  // Consulta ao banco de talentos
  profiles: TalentProfile[];
  meta: PaginationMeta | null;

  // Estado
  isLoading: boolean; // buscas
  isSaving: boolean; // criação, edição, remoção e upload
  error: string | null;
  clearError: () => void;

  // Meu perfil
  fetchMyProfile: () => Promise<TalentProfile | null>;
  createMyProfile: (input: TalentProfileInput) => Promise<boolean>;
  updateMyProfile: (input: TalentProfileInput) => Promise<boolean>;
  removeMyProfile: () => Promise<boolean>;

  // Foto
  uploadMyPhoto: (file: File) => Promise<boolean>;
  removeMyPhoto: () => Promise<boolean>;

  // Habilidades
  addSkill: (input: TalentSkillInput) => Promise<boolean>;
  updateSkill: (
    skillId: string,
    input: Partial<TalentSkillInput>,
  ) => Promise<boolean>;
  removeSkill: (skillId: string) => Promise<boolean>;

  // Experiências
  addExperience: (input: TalentExperienceInput) => Promise<boolean>;
  updateExperience: (
    experienceId: string,
    input: Partial<TalentExperienceInput>,
  ) => Promise<boolean>;
  removeExperience: (experienceId: string) => Promise<boolean>;

  // Formações
  addEducation: (input: TalentEducationInput) => Promise<boolean>;
  updateEducation: (
    educationId: string,
    input: Partial<TalentEducationInput>,
  ) => Promise<boolean>;
  removeEducation: (educationId: string) => Promise<boolean>;

  // Consulta
  fetchProfiles: (query?: TalentProfilesQuery) => Promise<void>;
  fetchProfile: (id: string) => Promise<TalentProfile | null>;
}
