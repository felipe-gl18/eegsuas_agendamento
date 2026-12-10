import { useCallback, useEffect, useState } from "react";
import {
  AlertCircleIcon,
  Loader2Icon,
  RefreshCwIcon,
  Trash2Icon,
  UsersIcon,
  Building2Icon,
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

import { useUnity } from "../../contexts/unities/useUnity";

interface UnityConsultantsSheetProps {
  unityId: string;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export default function UnityConsultantsSheet({
  unityId,
}: UnityConsultantsSheetProps) {
  const [open, setOpen] = useState(false);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const {
    consultants,
    fetchConsultants,
    removeConsultant,
    isLoadingConsultants,
    isSubmitting,
    error,
    clearError,
  } = useUnity();

  // ------------------------------------------------------------------------
  // Load consultants
  // ------------------------------------------------------------------------

  const loadConsultants = useCallback(async () => {
    try {
      await fetchConsultants(unityId);
    } catch {
      // O contexto já disponibiliza a mensagem de erro.
    }
  }, [fetchConsultants, unityId]);

  useEffect(() => {
    if (open) {
      loadConsultants();
    }
  }, [open, loadConsultants]);

  // ------------------------------------------------------------------------
  // Remove consultant
  // ------------------------------------------------------------------------

  async function handleRemove(userId: string) {
    setRemovingId(userId);

    try {
      await removeConsultant(unityId, userId);
      setConfirmingId(null);
    } catch {
      // O contexto já disponibiliza a mensagem de erro.
    } finally {
      setRemovingId(null);
    }
  }

  // ------------------------------------------------------------------------
  // Dialog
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
          Consultores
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
              <SheetTitle>Consultores da unidade</SheetTitle>

              <SheetDescription>
                Gerencie os consultores vinculados a esta unidade.
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4">
          <p className="text-sm text-muted-foreground">
            {consultants.length}{" "}
            {consultants.length === 1
              ? "consultor vinculado"
              : "consultores vinculados"}
          </p>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={loadConsultants}
              disabled={isLoadingConsultants || isSubmitting}
            >
              <RefreshCwIcon
                className={isLoadingConsultants ? "animate-spin" : ""}
              />
              Atualizar
            </Button>
          </div>
        </div>

        <Separator />

        {/* Consultants list */}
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
            {isLoadingConsultants && consultants.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16">
                <Loader2Icon className="size-8 animate-spin text-muted-foreground" />

                <p className="text-sm text-muted-foreground">
                  Carregando consultores...
                </p>
              </div>
            ) : consultants.length === 0 ? (
              !error && (
                <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                  <div className="flex size-14 items-center justify-center rounded-full bg-muted">
                    <UsersIcon className="size-7 text-muted-foreground" />
                  </div>

                  <div>
                    <p className="font-medium">Nenhum consultor vinculado</p>

                    <p className="mt-1 text-sm text-muted-foreground">
                      Utilize "Adicionar consultor" para incluir o primeiro.
                    </p>
                  </div>
                </div>
              )
            ) : (
              consultants.map((consultant) => {
                const { user } = consultant;

                const isConfirming = confirmingId === consultant.userId;
                const isRemoving = removingId === consultant.userId;

                return (
                  <article
                    key={consultant.id}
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

                        <span className="truncate">{user.occupation.name}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    {isConfirming ? (
                      <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={isRemoving}
                          onClick={() => handleRemove(consultant.userId)}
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
                        aria-label={`Remover ${user.name} dos consultores`}
                        disabled={!!removingId || isSubmitting}
                        onClick={() => {
                          clearError();
                          setConfirmingId(consultant.userId);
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
            {isLoadingConsultants && consultants.length > 0 && (
              <div className="flex items-center justify-center gap-2 py-3 text-sm text-muted-foreground">
                <Loader2Icon className="size-4 animate-spin" />
                Atualizando consultores...
              </div>
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
