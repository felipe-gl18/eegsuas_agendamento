import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircleIcon, Loader2Icon, PlusIcon } from "lucide-react";

import { z } from "zod";

export const announcementSchema = z.object({
  title: z
    .string()
    .min(3, "O título deve ter pelo menos 3 caracteres.")
    .max(150, "O título deve ter no máximo 150 caracteres."),

  content: z.string().min(10, "A mensagem deve ter pelo menos 10 caracteres."),
});

export type AnnouncementFormData = z.infer<typeof announcementSchema>;

import { useAnnouncement } from "../../contexts/announcements/useAnnouncement";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../components/ui/dialog";

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "../../components/ui/field";

import { Alert, AlertDescription } from "../../components/ui/alert";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Button } from "../../components/ui/button";

interface CreateAnnouncementDialogProps {
  trackId: string;
  onSuccess?: () => void;
}

export default function CreateAnnouncementDialog({
  trackId,
  onSuccess,
}: CreateAnnouncementDialogProps) {
  const [open, setOpen] = useState(false);

  const { createAnnouncement, isSubmitting, error, clearError } =
    useAnnouncement();

  const form = useForm<AnnouncementFormData>({
    resolver: zodResolver(announcementSchema),
    defaultValues: {
      title: "",
      content: "",
    },
  });

  async function onSubmit(data: AnnouncementFormData) {
    try {
      await createAnnouncement(trackId, data);

      form.reset();
      setOpen(false);

      onSuccess?.();
    } catch {
      // O context já disponibiliza a mensagem de erro.
    }
  }

  function handleOpenChange(value: boolean) {
    if (isSubmitting) return;

    setOpen(value);

    if (!value) {
      form.reset();
      clearError();
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger>
        <Button>
          <PlusIcon />
          Novo comunicado
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold tracking-tight">
            Novo comunicado
          </DialogTitle>

          <DialogDescription>
            Compartilhe informações importantes com os participantes desta
            trilha de treinamento.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup className="py-4">
            {error && (
              <Alert variant="destructive" role="alert">
                <AlertCircleIcon />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Controller
              name="title"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="announcement-title">Título</FieldLabel>

                  <Input
                    {...field}
                    id="announcement-title"
                    placeholder="Ex: Atualização do cronograma"
                    aria-invalid={fieldState.invalid}
                    disabled={isSubmitting}
                  />

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="content"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="announcement-content">
                    Mensagem
                  </FieldLabel>

                  <Textarea
                    {...field}
                    id="announcement-content"
                    placeholder="Escreva aqui o conteúdo do comunicado..."
                    className="min-h-40 resize-none"
                    aria-invalid={fieldState.invalid}
                    disabled={isSubmitting}
                  />

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => handleOpenChange(false)}
            >
              Cancelar
            </Button>

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2Icon className="animate-spin" />
                  Publicando...
                </>
              ) : (
                "Publicar comunicado"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
