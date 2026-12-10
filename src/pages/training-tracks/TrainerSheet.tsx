import { useEffect, useState } from "react";
import {
  AlertCircleIcon,
  Loader2Icon,
  RefreshCwIcon,
  Trash2Icon,
  UsersIcon,
} from "lucide-react";

import { useFormations } from "../../contexts/formations/useFormations";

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

interface TrainersSheetProps {
  trackId: string;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export default function TrainersSheet({ trackId }: TrainersSheetProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const { trainers, fetchTrainers, removeTrainer, error, clearError } =
    useFormations();

  async function loadTrainers() {
    setIsLoading(true);

    try {
      await fetchTrainers(trackId);
    } catch {
      // O context já disponibiliza a mensagem de erro.
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (open) {
      loadTrainers();
    }
  }, [open, trackId]);

  async function handleRemove(userId: string) {
    setRemovingId(userId);

    try {
      await removeTrainer(trackId, userId);
      setConfirmingId(null);
    } catch {
      // O context já disponibiliza a mensagem de erro.
    } finally {
      setRemovingId(null);
    }
  }

  function handleOpenChange(value: boolean) {
    if (removingId) return;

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
          Formadores
        </Button>
      </SheetTrigger>

      <SheetContent side="right" className="flex w-full flex-col sm:max-w-lg">
        <SheetHeader>
          <div className="flex items-center gap-2">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
              <UsersIcon className="size-5 text-primary" />
            </div>

            <div>
              <SheetTitle>Formadores</SheetTitle>
              <SheetDescription>
                Responsáveis por conduzir esta formação.
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="flex items-center justify-between px-4">
          <p className="text-sm text-muted-foreground">
            {trainers.length} formador(es)
          </p>

          <Button
            variant="ghost"
            size="sm"
            onClick={loadTrainers}
            disabled={isLoading || !!removingId}
          >
            <RefreshCwIcon className={isLoading ? "animate-spin" : ""} />
            Atualizar
          </Button>
        </div>

        <Separator />

        <ScrollArea className="flex-1 px-4">
          <div className="space-y-3 pb-6">
            {error && (
              <Alert variant="destructive" role="alert">
                <AlertCircleIcon />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {isLoading && trainers.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16">
                <Loader2Icon className="size-8 animate-spin text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Carregando formadores...
                </p>
              </div>
            ) : trainers.length === 0 ? (
              !error && (
                <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                  <div className="flex size-14 items-center justify-center rounded-full bg-muted">
                    <UsersIcon className="size-7 text-muted-foreground" />
                  </div>

                  <div>
                    <p className="font-medium">Nenhum formador ainda</p>

                    <p className="mt-1 text-sm text-muted-foreground">
                      Use "Adicionar formador" para incluir o primeiro.
                    </p>
                  </div>
                </div>
              )
            ) : (
              trainers.map((trainer) => {
                const { user } = trainer;
                const isConfirming = confirmingId === trainer.userId;
                const isRemoving = removingId === trainer.userId;

                return (
                  <article
                    key={trainer.id}
                    className="flex items-center gap-3 rounded-lg border p-4"
                  >
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium">
                      {getInitials(user.name)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold leading-tight">
                        {user.name}
                      </h3>

                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>

                      <p className="truncate text-xs text-muted-foreground">
                        {user.occupation.name} ·{" "}
                        {user.unity.acronym ?? user.unity.name}
                      </p>
                    </div>

                    {isConfirming ? (
                      <div className="flex shrink-0 items-center gap-1">
                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={isRemoving}
                          onClick={() => handleRemove(trainer.userId)}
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
                        aria-label={`Remover ${user.name} dos formadores`}
                        disabled={!!removingId}
                        onClick={() => {
                          clearError();
                          setConfirmingId(trainer.userId);
                        }}
                      >
                        <Trash2Icon />
                      </Button>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
