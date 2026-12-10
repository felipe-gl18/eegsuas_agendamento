import { useEffect, useState } from "react";
import {
  AlertCircleIcon,
  CheckIcon,
  Loader2Icon,
  SearchIcon,
  UserPlusIcon,
} from "lucide-react";

import { useUsers } from "../../contexts/users/useUsers";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../components/ui/dialog";

import { Alert, AlertDescription } from "../../components/ui/alert";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { useUnity } from "../../contexts/unities/useUnity";

const SEARCH_DEBOUNCE_MS = 300;
const RESULTS_LIMIT = 10;

interface AddUnityConsultantDialogProps {
  unityId: string;
  onSuccess?: () => void;
}

export default function AddUnityConsultantDialog({
  unityId,
  onSuccess,
}: AddUnityConsultantDialogProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [addingUserId, setAddingUserId] = useState<string | null>(null);

  const {
    users,
    isLoading: isSearching,
    error: usersError,
    clearError: clearUsersError,
    fetchUsers,
  } = useUsers();

  const {
    consultants,
    addConsultant,
    isSubmitting,
    error: consultantError,
    clearError: clearConsultantError,
  } = useUnity();

  const error = consultantError ?? usersError;

  const consultantIds = new Set(
    consultants.map((consultant) => consultant.userId),
  );

  // ------------------------------------------------------------------------
  // Search users with debounce
  // ------------------------------------------------------------------------

  useEffect(() => {
    if (!open) return;

    const timeout = setTimeout(() => {
      fetchUsers({
        page: 1,
        limit: RESULTS_LIMIT,
        search: search.trim() || undefined,
      }).catch(() => {
        // Erro já tratado pelo contexto.
      });
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timeout);
  }, [open, search, fetchUsers]);

  // ------------------------------------------------------------------------
  // Add consultant
  // ------------------------------------------------------------------------

  async function handleSelect(userId: string) {
    if (isSubmitting || consultantIds.has(userId)) return;

    setAddingUserId(userId);

    try {
      await addConsultant(unityId, { userId });

      setOpen(false);
      setSearch("");

      onSuccess?.();
    } catch {
      // Erro já tratado pelo contexto.
    } finally {
      setAddingUserId(null);
    }
  }

  // ------------------------------------------------------------------------
  // Dialog
  // ------------------------------------------------------------------------

  function handleOpenChange(value: boolean) {
    if (isSubmitting) return;

    setOpen(value);

    if (!value) {
      setSearch("");
      clearConsultantError();
      clearUsersError();
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger>
        <Button>
          <UserPlusIcon />
          Adicionar consultor
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold tracking-tight">
            Adicionar consultor
          </DialogTitle>

          <DialogDescription>
            Busque pelo nome ou e-mail e selecione o usuário para vinculá-lo
            como consultor desta unidade.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-4">
          {/* Error */}
          {error && (
            <Alert variant="destructive" role="alert">
              <AlertCircleIcon />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Search */}
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por nome ou e-mail..."
              className="pl-9"
              autoFocus
              disabled={isSubmitting}
              aria-label="Buscar usuário"
            />

            {isSearching && (
              <Loader2Icon className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
            )}
          </div>

          {/* Users */}
          <div className="max-h-80 overflow-y-auto rounded-md border">
            {users.length === 0 && !isSearching ? (
              <p className="p-6 text-center text-sm text-muted-foreground">
                Nenhum usuário encontrado.
              </p>
            ) : (
              <ul className="divide-y">
                {users.map((user) => {
                  const isConsultant = consultantIds.has(user.id);
                  const isAdding = addingUserId === user.id;

                  return (
                    <li key={user.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(user.id)}
                        disabled={isConsultant || isSubmitting}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-transparent"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {user.name}
                          </p>

                          <p className="truncate text-xs text-muted-foreground">
                            {user.email}
                          </p>

                          <p className="truncate text-xs text-muted-foreground">
                            {user.occupation?.name}
                            {user.unity &&
                              ` · ${user.unity.acronym ?? user.unity.name}`}
                          </p>
                        </div>

                        {isAdding ? (
                          <Loader2Icon className="size-4 shrink-0 animate-spin" />
                        ) : isConsultant ? (
                          <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                            <CheckIcon className="size-4" />
                            Já é consultor
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-2">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={() => handleOpenChange(false)}
          >
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
