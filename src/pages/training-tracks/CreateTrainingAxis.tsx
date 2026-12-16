import { useEffect, useState } from "react";
import {
  AlertCircleIcon,
  Loader2Icon,
  PencilIcon,
  Trash2Icon,
  LayersIcon,
  FileAxis3D,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../components/ui/dialog";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../components/ui/alert-dialog";

import { Alert, AlertDescription } from "../../components/ui/alert";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { Label } from "../../components/ui/label";
import { useTrainingAxis } from "../../contexts/training-axis/useTrainingAxis";

interface CreateTrainingAxisProps {
  onSuccess?: () => void;
}

export default function CreateTrainingAxis({
  onSuccess,
}: CreateTrainingAxisProps) {
  const [open, setOpen] = useState(false);
  const [editingAxisId, setEditingAxisId] = useState<string | null>(null);
  const [deletingAxisId, setDeletingAxisId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [order, setOrder] = useState("");

  const {
    axes,
    isLoading,
    isSubmitting,
    error,
    clearError,
    fetchAxes,
    createAxis,
    updateAxis,
    deleteAxis,
  } = useTrainingAxis();

  // ------------------------------------------------------------------------
  // Fetch axes
  // ------------------------------------------------------------------------

  useEffect(() => {
    fetchAxes().catch(() => {
      // Erro já tratado pelo contexto.
    });
  }, [fetchAxes]);

  // ------------------------------------------------------------------------
  // Form helpers
  // ------------------------------------------------------------------------

  function resetForm() {
    setName("");
    setOrder("");
    setEditingAxisId(null);
    clearError();
  }

  function handleOpenChange(value: boolean) {
    if (isSubmitting) return;

    setOpen(value);

    if (!value) {
      resetForm();
    }
  }

  function handleEdit(axis: (typeof axes)[number]) {
    setEditingAxisId(axis.id);
    setName(axis.name);
    setOrder(String(axis.order));
    clearError();
    setOpen(true);
  }

  // ------------------------------------------------------------------------
  // Create / Update axis
  // ------------------------------------------------------------------------

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim() || isSubmitting) return;

    const parsedOrder = order.trim() ? Number(order) : undefined;

    if (
      parsedOrder !== undefined &&
      (!Number.isInteger(parsedOrder) || parsedOrder < 0)
    ) {
      return;
    }

    try {
      const dto = {
        name: name.trim(),
        order: parsedOrder,
      };

      if (editingAxisId) {
        await updateAxis(editingAxisId, dto);
      } else {
        await createAxis(dto);
      }

      await fetchAxes();

      handleOpenChange(false);
      onSuccess?.();
    } catch {
      // Erro já tratado pelo contexto.
    }
  }

  // ------------------------------------------------------------------------
  // Delete axis
  // ------------------------------------------------------------------------

  async function handleDelete() {
    if (!deletingAxisId || isSubmitting) return;

    try {
      await deleteAxis(deletingAxisId);

      setDeletingAxisId(null);
      await fetchAxes();

      onSuccess?.();
    } catch {
      // Erro já tratado pelo contexto.
    }
  }

  // ------------------------------------------------------------------------
  // Dialog
  // ------------------------------------------------------------------------

  return (
    <div className="space-y-4">
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>
          <Button>
            <FileAxis3D />
            Eixos
          </Button>
        </DialogTrigger>

        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold tracking-tight">
              {editingAxisId ? "Editar eixo" : "Adicionar eixo"}
            </DialogTitle>

            <DialogDescription>
              {editingAxisId
                ? "Atualize as informações deste eixo de formação."
                : "Preencha as informações para criar um novo eixo de formação."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            {error && (
              <Alert variant="destructive" role="alert">
                <AlertCircleIcon />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="axis-name">Nome do eixo</Label>

              <Input
                id="axis-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ex: Tecnologia e Inovação"
                disabled={isSubmitting}
                autoFocus
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="axis-order">Ordem</Label>

              <Input
                id="axis-order"
                type="number"
                min={0}
                step={1}
                value={order}
                onChange={(event) => setOrder(event.target.value)}
                placeholder="Ex: 1"
                disabled={isSubmitting}
              />

              <p className="text-xs text-muted-foreground">
                Define a posição de exibição deste eixo.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => handleOpenChange(false)}
              >
                Cancelar
              </Button>

              <Button type="submit" disabled={isSubmitting || !name.trim()}>
                {isSubmitting ? <Loader2Icon className="animate-spin" /> : null}

                {editingAxisId ? "Salvar alterações" : "Criar eixo"}
              </Button>
            </div>
          </form>

          {/* ------------------------------------------------------------------ */}
          {/* Existing axes */}
          {/* ------------------------------------------------------------------ */}

          <div className="rounded-lg border">
            <div className="border-b px-4 py-3">
              <h3 className="font-semibold">Eixos cadastrados</h3>
              <p className="text-sm text-muted-foreground">
                Gerencie os eixos de formação existentes.
              </p>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center gap-2 p-8 text-sm text-muted-foreground">
                <Loader2Icon className="size-4 animate-spin" />
                Carregando eixos...
              </div>
            ) : axes.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 p-8 text-center">
                <LayersIcon className="size-8 text-muted-foreground" />

                <p className="text-sm font-medium">Nenhum eixo cadastrado.</p>

                <p className="text-xs text-muted-foreground">
                  Adicione um novo eixo para começar.
                </p>
              </div>
            ) : (
              <ul className="divide-y">
                {axes.map((axis) => (
                  <li
                    key={axis.id}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {axis.name}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        Ordem: {axis.order} · {axis._count.trainingTracks}{" "}
                        {axis._count.trainingTracks === 1
                          ? "trilha vinculada"
                          : "trilhas vinculadas"}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(axis)}
                        disabled={isSubmitting}
                        aria-label={`Editar ${axis.name}`}
                      >
                        <PencilIcon className="size-4" />
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDeletingAxisId(axis.id)}
                        disabled={isSubmitting}
                        aria-label={`Excluir ${axis.name}`}
                      >
                        <Trash2Icon className="size-4" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* ------------------------------------------------------------------ */}
          {/* Delete confirmation */}
          {/* ------------------------------------------------------------------ */}

          <AlertDialog
            open={!!deletingAxisId}
            onOpenChange={(value) => {
              if (!isSubmitting && !value) {
                setDeletingAxisId(null);
              }
            }}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Excluir eixo?</AlertDialogTitle>

                <AlertDialogDescription>
                  Essa ação não poderá ser desfeita. Tem certeza de que deseja
                  excluir este eixo de formação?
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter>
                <AlertDialogCancel disabled={isSubmitting}>
                  Cancelar
                </AlertDialogCancel>

                <AlertDialogAction
                  onClick={(event) => {
                    event.preventDefault();
                    handleDelete();
                  }}
                  disabled={isSubmitting}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {isSubmitting ? (
                    <Loader2Icon className="size-4 animate-spin" />
                  ) : (
                    "Excluir"
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </DialogContent>
      </Dialog>
    </div>
  );
}
