import { useCallback, useMemo, useState, type ReactNode } from "react";

import { TalentBankContext } from "./TalentBankContext";
import type {
  PaginationMeta,
  TalentBankContextData,
  TalentEducation,
  TalentEducationInput,
  TalentExperience,
  TalentExperienceInput,
  TalentProfile,
  TalentProfileInput,
  TalentProfilesQuery,
  TalentSkill,
  TalentSkillInput,
} from "./types";
import { toast } from "sonner";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3333";

const BASE_PATH = "/talent-bank";

// --------------------------------------------------------------------------
// API Request
// --------------------------------------------------------------------------

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
}

class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function readErrorMessage(response: Response): Promise<string> {
  const data = await response.json().catch(() => null);

  const message = Array.isArray(data?.message)
    ? data.message.join(" ")
    : data?.message;

  return message ?? "Ocorreu um erro. Tente novamente.";
}

async function request<T = void>(
  path: string,
  { method = "GET", body }: RequestOptions = {},
): Promise<T> {
  const isFormData = body instanceof FormData;

  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      credentials: "include",
      // Em FormData o navegador define o Content-Type (com o boundary).
      headers:
        body !== undefined && !isFormData
          ? { "Content-Type": "application/json" }
          : undefined,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
    });
  } catch {
    throw new Error(
      "Não foi possível conectar ao servidor. Verifique sua conexão.",
    );
  }

  if (!response.ok) {
    throw new ApiError(await readErrorMessage(response), response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

// --------------------------------------------------------------------------
// Helpers
// --------------------------------------------------------------------------

function handleApiError(err: unknown, fallback: string, title: string): string {
  const message = getErrorMessage(err, fallback);

  toast.error(title, {
    description: message,
    position: "top-center",
  });

  return message;
}

function getErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

function buildQueryString(query: TalentProfilesQuery): string {
  const params = new URLSearchParams();

  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));
  if (query.search?.trim()) params.set("search", query.search.trim());

  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

// --------------------------------------------------------------------------
// Provider
// --------------------------------------------------------------------------

interface TalentBankProviderProps {
  children: ReactNode;
}

export function TalentBankProvider({ children }: TalentBankProviderProps) {
  // -------------------------------------
  // State
  // -------------------------------------

  const [myProfile, setMyProfile] = useState<TalentProfile | null>(null);
  const [hasLoadedMyProfile, setHasLoadedMyProfile] = useState(false);

  const [profiles, setProfiles] = useState<TalentProfile[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  // -------------------------------------
  // Wrapper das mutações: controla isSaving/error e retorna sucesso
  // -------------------------------------

  const mutate = useCallback(
    async (
      action: () => Promise<void>,
      fallback: string,
      title: string,
    ): Promise<boolean> => {
      setIsSaving(true);
      setError(null);

      try {
        await action();
        return true;
      } catch (err) {
        const message = handleApiError(err, fallback, title);
        setError(message);
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [],
  );

  // Atualiza uma lista do meu perfil sem precisar refazer o GET.
  const patchMyProfile = useCallback(
    (updater: (profile: TalentProfile) => TalentProfile) => {
      setMyProfile((current) => (current ? updater(current) : current));
    },
    [],
  );

  // -------------------------------------
  // Meu perfil
  // -------------------------------------

  const fetchMyProfile = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const profile = await request<TalentProfile>(`${BASE_PATH}/me`);
      setMyProfile(profile);
      return profile;
    } catch (err) {
      // 404 = o usuário ainda não criou o perfil. Não é um erro de tela.
      if (err instanceof ApiError && err.status === 404) {
        setMyProfile(null);
        return null;
      }

      const message = handleApiError(
        err,
        "Não foi possível carregar seu perfil.",
        "Erro ao carregar perfil",
      );

      setError(message);
      return null;
    } finally {
      setHasLoadedMyProfile(true);
      setIsLoading(false);
    }
  }, []);

  const createMyProfile = useCallback(
    (input: TalentProfileInput) =>
      mutate(
        async () => {
          const profile = await request<TalentProfile>(`${BASE_PATH}/me`, {
            method: "POST",
            body: input,
          });
          setMyProfile(profile);
        },
        "Não foi possível criar seu perfil.",
        "Erro ao criar perfil",
      ),
    [mutate],
  );

  const updateMyProfile = useCallback(
    (input: TalentProfileInput) =>
      mutate(
        async () => {
          const profile = await request<TalentProfile>(`${BASE_PATH}/me`, {
            method: "PATCH",
            body: input,
          });
          setMyProfile(profile);
        },
        "Não foi possível atualizar seu perfil.",
        "Erro ao atualizar perfil",
      ),
    [mutate],
  );

  const removeMyProfile = useCallback(
    () =>
      mutate(
        async () => {
          await request(`${BASE_PATH}/me`, { method: "DELETE" });
          setMyProfile(null);
        },
        "Não foi possível remover seu perfil.",
        "Erro ao remover perfil",
      ),
    [mutate],
  );

  // -------------------------------------
  // Foto
  // -------------------------------------

  const uploadMyPhoto = useCallback(
    (file: File) =>
      mutate(
        async () => {
          const formData = new FormData();
          formData.append("photo", file);

          const { photoUrl } = await request<{ photoUrl: string }>(
            `${BASE_PATH}/me/photo`,
            { method: "PUT", body: formData },
          );

          patchMyProfile((profile) => ({
            ...profile,
            photoUrl,
            photoMimeType: file.type,
          }));
        },
        "Não foi possível enviar a foto.",
        "Erro ao enviar foto",
      ),
    [mutate, patchMyProfile],
  );

  const removeMyPhoto = useCallback(
    () =>
      mutate(
        async () => {
          await request(`${BASE_PATH}/me/photo`, { method: "DELETE" });

          patchMyProfile((profile) => ({
            ...profile,
            photoUrl: null,
            photoMimeType: null,
          }));
        },
        "Não foi possível remover a foto.",
        "Erro ao remover foto",
      ),
    [mutate, patchMyProfile],
  );

  // -------------------------------------
  // Habilidades
  // -------------------------------------

  const addSkill = useCallback(
    (input: TalentSkillInput) =>
      mutate(
        async () => {
          const skill = await request<TalentSkill>(`${BASE_PATH}/me/skills`, {
            method: "POST",
            body: input,
          });

          patchMyProfile((profile) => ({
            ...profile,
            skills: [...profile.skills, skill],
          }));
        },
        "Não foi possível adicionar a habilidade.",
        "Erro ao adicionar habilidade",
      ),
    [mutate, patchMyProfile],
  );

  const updateSkill = useCallback(
    (skillId: string, input: Partial<TalentSkillInput>) =>
      mutate(
        async () => {
          const skill = await request<TalentSkill>(
            `${BASE_PATH}/me/skills/${skillId}`,
            { method: "PATCH", body: input },
          );

          patchMyProfile((profile) => ({
            ...profile,
            skills: profile.skills.map((item) =>
              item.id === skillId ? skill : item,
            ),
          }));
        },
        "Não foi possível atualizar a habilidade.",
        "Erro ao atualizar habilidade",
      ),
    [mutate, patchMyProfile],
  );

  const removeSkill = useCallback(
    (skillId: string) =>
      mutate(
        async () => {
          await request(`${BASE_PATH}/me/skills/${skillId}`, {
            method: "DELETE",
          });

          patchMyProfile((profile) => ({
            ...profile,
            skills: profile.skills.filter((item) => item.id !== skillId),
          }));
        },
        "Não foi possível remover a habilidade.",
        "Erro ao remover habilidade",
      ),
    [mutate, patchMyProfile],
  );

  // -------------------------------------
  // Experiências
  // -------------------------------------

  const addExperience = useCallback(
    (input: TalentExperienceInput) =>
      mutate(
        async () => {
          const experience = await request<TalentExperience>(
            `${BASE_PATH}/me/experiences`,
            { method: "POST", body: input },
          );

          patchMyProfile((profile) => ({
            ...profile,
            experiences: [experience, ...profile.experiences],
          }));
        },
        "Não foi possível adicionar a experiência.",
        "Erro ao adicionar experiência",
      ),
    [mutate, patchMyProfile],
  );

  const updateExperience = useCallback(
    (experienceId: string, input: Partial<TalentExperienceInput>) =>
      mutate(
        async () => {
          const experience = await request<TalentExperience>(
            `${BASE_PATH}/me/experiences/${experienceId}`,
            { method: "PATCH", body: input },
          );

          patchMyProfile((profile) => ({
            ...profile,
            experiences: profile.experiences.map((item) =>
              item.id === experienceId ? experience : item,
            ),
          }));
        },
        "Não foi possível atualizar a experiência.",
        "Erro ao atualizar experiência",
      ),
    [mutate, patchMyProfile],
  );

  const removeExperience = useCallback(
    (experienceId: string) =>
      mutate(
        async () => {
          await request(`${BASE_PATH}/me/experiences/${experienceId}`, {
            method: "DELETE",
          });

          patchMyProfile((profile) => ({
            ...profile,
            experiences: profile.experiences.filter(
              (item) => item.id !== experienceId,
            ),
          }));
        },
        "Não foi possível remover a experiência.",
        "Erro ao remover experiência",
      ),
    [mutate, patchMyProfile],
  );

  // -------------------------------------
  // Formações
  // -------------------------------------

  const addEducation = useCallback(
    (input: TalentEducationInput) =>
      mutate(
        async () => {
          const education = await request<TalentEducation>(
            `${BASE_PATH}/me/educations`,
            { method: "POST", body: input },
          );

          patchMyProfile((profile) => ({
            ...profile,
            educations: [education, ...profile.educations],
          }));
        },
        "Não foi possível adicionar a formação.",
        "Erro ao adicionar formação",
      ),
    [mutate, patchMyProfile],
  );

  const updateEducation = useCallback(
    (educationId: string, input: Partial<TalentEducationInput>) =>
      mutate(
        async () => {
          const education = await request<TalentEducation>(
            `${BASE_PATH}/me/educations/${educationId}`,
            { method: "PATCH", body: input },
          );

          patchMyProfile((profile) => ({
            ...profile,
            educations: profile.educations.map((item) =>
              item.id === educationId ? education : item,
            ),
          }));
        },
        "Não foi possível atualizar a formação.",
        "Erro ao atualizar formação",
      ),
    [mutate, patchMyProfile],
  );

  const removeEducation = useCallback(
    (educationId: string) =>
      mutate(
        async () => {
          await request(`${BASE_PATH}/me/educations/${educationId}`, {
            method: "DELETE",
          });

          patchMyProfile((profile) => ({
            ...profile,
            educations: profile.educations.filter(
              (item) => item.id !== educationId,
            ),
          }));
        },
        "Não foi possível remover a formação.",
        "Erro ao remover formação",
      ),
    [mutate, patchMyProfile],
  );

  // -------------------------------------
  // Consulta ao banco de talentos
  // -------------------------------------

  const fetchProfiles = useCallback(async (query: TalentProfilesQuery = {}) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await request<PaginatedResponse<TalentProfile>>(
        `${BASE_PATH}${buildQueryString(query)}`,
      );

      setProfiles(response.data);
      setMeta(response.meta);
    } catch (err) {
      const message = handleApiError(
        err,
        "Não foi possível carregar os perfis.",
        "Erro ao carregar perfis",
      );

      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchProfile = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);

    try {
      return await request<TalentProfile>(`${BASE_PATH}/${id}`);
    } catch (err) {
      const message = handleApiError(
        err,
        "Não foi possível carregar o perfil.",
        "Erro ao carregar perfil",
      );

      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // -------------------------------------
  // Value
  // -------------------------------------

  const value = useMemo<TalentBankContextData>(
    () => ({
      myProfile,
      hasLoadedMyProfile,
      profiles,
      meta,
      isLoading,
      isSaving,
      error,
      clearError,
      fetchMyProfile,
      createMyProfile,
      updateMyProfile,
      removeMyProfile,
      uploadMyPhoto,
      removeMyPhoto,
      addSkill,
      updateSkill,
      removeSkill,
      addExperience,
      updateExperience,
      removeExperience,
      addEducation,
      updateEducation,
      removeEducation,
      fetchProfiles,
      fetchProfile,
    }),
    [
      myProfile,
      hasLoadedMyProfile,
      profiles,
      meta,
      isLoading,
      isSaving,
      error,
      clearError,
      fetchMyProfile,
      createMyProfile,
      updateMyProfile,
      removeMyProfile,
      uploadMyPhoto,
      removeMyPhoto,
      addSkill,
      updateSkill,
      removeSkill,
      addExperience,
      updateExperience,
      removeExperience,
      addEducation,
      updateEducation,
      removeEducation,
      fetchProfiles,
      fetchProfile,
    ],
  );

  return (
    <TalentBankContext.Provider value={value}>
      {children}
    </TalentBankContext.Provider>
  );
}
