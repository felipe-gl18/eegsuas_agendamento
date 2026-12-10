import { useCallback, useEffect, useState } from "react";
import {
  AlertCircleIcon,
  Building2Icon,
  Loader2Icon,
  RefreshCwIcon,
  Trash2Icon,
  UsersIcon,
} from "lucide-react";

import { Button } from "../../components/ui/button";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../../components/ui/sheet";

import { Alert, AlertDescription } from "../../components/ui/alert";
import { ScrollArea } from "../../components/ui/scroll-area";
import { Separator } from "../../components/ui/separator";

import { useUniversity } from "../../contexts/universities/useUniversity";

interface UniversityRepresentativesSheetProps {
  universityId: string;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export default function UniversityRepresentativesSheet({
  universityId,
}: UniversityRepresentativesSheetProps) {
  const [open, setOpen] = useState(false);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const {
    representatives,
    fetchRepresentatives,
    removeRepresentative,
    isLoadingRepresentatives,
    isSubmitting,
    error,
    clearError,
  } = useUniversity();

  // ------------------------------------------------------------------------
  // Load representatives
  // ------------------------------------------------------------------------

  const loadRepresentatives = useCallback(async () => {
    try {
      await fetchRepresentatives(universityId);
    } catch {
      // O contexto já disponibiliza a mensagem de erro.
    }
  }, [fetchRepresentatives, universityId]);

  useEffect(() => {
    if (open) {
      loadRepresentatives();
    }
  }, [open, loadRepresentatives]);

  // ------------------------------------------------------------------------
  // Remove representative
  // ------------------------------------------------------------------------

  async function handleRemove(userId: string) {
    setRemovingId(userId);

    try {
      await removeRepresentative(universityId, userId);
      setConfirmingId(null);
    } catch {
      // O contexto já disponibiliza a mensagem de erro.
    } finally {
      setRemovingId(null);
    }
  }

  // ------------------------------------------------------------------------
  // Sheet
  // ------------------------------------------------------------------------

  function handleOpenChange(value: boolean) {
    if (isSubmitting || removingId) return;

    setOpen(value);

    if (!value) {
      setConfirmingId(null);
      clearError();
    }
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger>
        <Button variant="outline" size="lg">
          <UsersIcon />
          Representantes
        </Button>
      </SheetTrigger>

      <SheetContent side="right" className="flex w-full flex-col sm:max-w-lg">
        {/* Header */}
        <SheetHeader>
          <div className="flex items-center gap-2">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
              <UsersIcon className="size-5 text-primary" />
            </div>

            <div>
              <SheetTitle>Representantes da universidade</SheetTitle>

              <SheetDescription>
                Gerencie os representantes vinculados a esta universidade.
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4">
          <p className="text-sm text-muted-foreground">
            {representatives.length}{" "}
            {representatives.length === 1
              ? "representante vinculado"
              : "representantes vinculados"}
          </p>

          <Button
            variant="ghost"
            size="sm"
            onClick={loadRepresentatives}
            disabled={isLoadingRepresentatives || isSubmitting}
          >
            <RefreshCwIcon
              className={isLoadingRepresentatives ? "animate-spin" : ""}
            />
            Atualizar
          </Button>
        </div>

        <Separator />

        {/* Representatives list */}
        <ScrollArea className="flex-1 px-4">
          <div className="space-y-3 pb-6">
            {/* Error */}
            {error && (
              <Alert variant="destructive" role="alert">
                <AlertCircleIcon />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Loading */}
            {isLoadingRepresentatives && representatives.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16">
                <Loader2Icon className="size-8 animate-spin text-muted-foreground" />

                <p className="text-sm text-muted-foreground">
                  Carregando representantes...
                </p>
              </div>
            ) : representatives.length === 0 ? (
              !error && (
                <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                  <div className="flex size-14 items-center justify-center rounded-full bg-muted">
                    <UsersIcon className="size-7 text-muted-foreground" />
                  </div>

                  <div>
                    <p className="font-medium">
                      Nenhum representante vinculado
                    </p>

                    <p className="mt-1 text-sm text-muted-foreground">
                      Utilize "Adicionar representante" para incluir o primeiro.
                    </p>
                  </div>
                </div>
              )
            ) : (
              representatives.map((representative) => {
                const { user } = representative;

                const isConfirming = confirmingId === representative.userId;

                const isRemoving = removingId === representative.userId;

                return (
                  <article
                    key={representative.id}
                    className="flex items-center gap-3 rounded-lg border p-4"
                  >
                    {/* Avatar */}
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium text-[#514949]">
                      {getInitials(user.name)}
                    </div>

                    {/* User information */}
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold leading-tight">
                        {user.name}
                      </h3>

                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>

                      <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                        <Building2Icon className="size-3 shrink-0" />

                        <span>Representante institucional</span>
                      </div>
                    </div>

                    {/* Actions */}
                    {isConfirming ? (
                      <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={isRemoving}
                          onClick={() => handleRemove(representative.userId)}
                        >
                          {isRemoving ? (
                            <Loader2Icon className="animate-spin" />
                          ) : (
                            "Confirmar"
                          )}
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={isRemoving}
                          onClick={() => setConfirmingId(null)}
                        >
                          Cancelar
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="shrink-0 text-muted-foreground hover:text-destructive"
                        aria-label={`Remover ${user.name} dos representantes`}
                        disabled={!!removingId || isSubmitting}
                        onClick={() => {
                          clearError();
                          setConfirmingId(representative.userId);
                        }}
                      >
                        <Trash2Icon />
                      </Button>
                    )}
                  </article>
                );
              })
            )}

            {/* Loading refresh */}
            {isLoadingRepresentatives && representatives.length > 0 && (
              <div className="flex items-center justify-center gap-2 py-3 text-sm text-muted-foreground">
                <Loader2Icon className="size-4 animate-spin" />
                Atualizando representantes...
              </div>
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
