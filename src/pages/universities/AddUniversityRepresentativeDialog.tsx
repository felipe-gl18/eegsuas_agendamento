import { useEffect, useState } from "react";
import {
  AlertCircleIcon,
  CheckIcon,
  Loader2Icon,
  SearchIcon,
  UserPlusIcon,
} from "lucide-react";

import { useUsers } from "../../contexts/users/useUsers";
import { useUniversity } from "../../contexts/universities/useUniversity";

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

const SEARCH_DEBOUNCE_MS = 300;
const RESULTS_LIMIT = 10;

interface AddUniversityRepresentativeDialogProps {
  universityId: string;
  onSuccess?: () => void;
}

export default function AddUniversityRepresentativeDialog({
  universityId,
  onSuccess,
}: AddUniversityRepresentativeDialogProps) {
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
    representatives,
    addRepresentative,
    isSubmitting,
    error: representativeError,
    clearError: clearRepresentativeError,
  } = useUniversity();

  const error = representativeError ?? usersError;

  const representativeIds = new Set(
    representatives.map((representative) => representative.userId),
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
  // Add representative
  // ------------------------------------------------------------------------

  async function handleSelect(userId: string) {
    if (isSubmitting || representativeIds.has(userId)) return;

    setAddingUserId(userId);

    try {
      await addRepresentative(universityId, { userId });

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
      clearRepresentativeError();
      clearUsersError();
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger>
        <Button>
          <UserPlusIcon />
          Adicionar representante
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold tracking-tight">
            Adicionar representante
          </DialogTitle>

          <DialogDescription>
            Busque pelo nome ou e-mail e selecione o usuário para vinculá-lo
            como representante desta universidade.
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
                  const isRepresentative = representativeIds.has(user.id);
                  const isAdding = addingUserId === user.id;

                  return (
                    <li key={user.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(user.id)}
                        disabled={isRepresentative || isSubmitting}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-transparent"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {user.name}
                          </p>

                          <p className="truncate text-xs text-muted-foreground">
                            {user.email}
                          </p>
                        </div>

                        {isAdding ? (
                          <Loader2Icon className="size-4 shrink-0 animate-spin" />
                        ) : isRepresentative ? (
                          <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                            <CheckIcon className="size-4" />
                            Já é representante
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
