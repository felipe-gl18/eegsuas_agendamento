import { useEffect, useId, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  CalendarClock,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  Plus,
} from "lucide-react";

import { Button } from "../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { useUniversity } from "../../contexts/universities/useUniversity";
import type { CreatedUniversityInvitation } from "../../contexts/universities/types";

// --------------------------------------------------------------------------
// Form
// --------------------------------------------------------------------------

interface InvitationFormValues {
  email: string;
  universityName: string;
  expiresInDays: string;
}

const DEFAULT_VALUES: InvitationFormValues = {
  email: "",
  universityName: "",
  expiresInDays: "7",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// --------------------------------------------------------------------------
// Component
// --------------------------------------------------------------------------

export function CreateUniversityInvitation() {
  const { createInvitation, isSubmitting, clearError } = useUniversity();

  const [open, setOpen] = useState(false);
  const [created, setCreated] = useState<CreatedUniversityInvitation | null>(
    null,
  );
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const copyTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const linkInputRef = useRef<HTMLInputElement>(null);

  const emailId = useId();
  const nameId = useId();
  const daysId = useId();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InvitationFormValues>({ defaultValues: DEFAULT_VALUES });

  useEffect(() => {
    return () => clearTimeout(copyTimeout.current);
  }, []);

  // Reseta ao abrir (e não ao fechar) para não piscar o formulário
  // durante a animação de saída do modal.
  function openDialog() {
    reset(DEFAULT_VALUES);
    setCreated(null);
    setSubmitError(null);
    setCopied(false);
    clearError();
    setOpen(true);
  }

  function handleOpenChange(next: boolean) {
    if (!next && isSubmitting) return;
    setOpen(next);
  }

  function handleCreateAnother() {
    reset(DEFAULT_VALUES);
    setCreated(null);
    setSubmitError(null);
    setCopied(false);
  }

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);

    try {
      const invitation = await createInvitation({
        email: values.email.trim().toLowerCase(),
        universityName: values.universityName.trim() || undefined,
        expiresInDays: Number(values.expiresInDays),
      });

      setCreated(invitation);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Não foi possível gerar o convite.",
      );
    }
  });

  async function handleCopy() {
    if (!created) return;

    try {
      await navigator.clipboard.writeText(created.link);
    } catch {
      // Sem acesso à área de transferência: seleciona para copiar manualmente.
      linkInputRef.current?.select();
      return;
    }

    setCopied(true);
    clearTimeout(copyTimeout.current);
    copyTimeout.current = setTimeout(() => setCopied(false), 2000);
  }

  // ------------------------------------------------------------------------
  // Render
  // ------------------------------------------------------------------------

  return (
    <>
      <Button type="button" onClick={openDialog}>
        <Plus className="size-4" />
        Criar seção de inscrição
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-[480px]">
          {created ? (
            <>
              <DialogHeader>
                <DialogTitle>Convite gerado</DialogTitle>
                <DialogDescription>
                  Envie o link abaixo para a universidade concluir o cadastro.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Resumo */}
                <div className="space-y-2 rounded-lg border border-[#6c3eb8]/40 bg-[#f3edfc]/50 p-3">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <CheckCircle2 className="size-4 text-[#6c3eb8]" />
                    {created.universityName ?? "Universidade convidada"}
                  </div>

                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="size-4 shrink-0" />
                    <span className="truncate">{created.email}</span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CalendarClock className="size-4 shrink-0" />
                    <span>
                      Válido até{" "}
                      {format(
                        new Date(created.expiresAt),
                        "dd 'de' MMMM 'de' yyyy",
                        { locale: ptBR },
                      )}
                    </span>
                  </div>
                </div>

                {/* Link */}
                <div className="space-y-2">
                  <Label htmlFor="invitation-link">Link de cadastro</Label>

                  <div className="flex items-stretch gap-2">
                    <Input
                      id="invitation-link"
                      ref={linkInputRef}
                      readOnly
                      value={created.link}
                      onFocus={(event) => event.currentTarget.select()}
                      className="min-w-0 flex-1"
                    />

                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCopy}
                      aria-label="Copiar link"
                      className="shrink-0"
                    >
                      {copied ? (
                        <>
                          <Check className="size-4 text-[#6c3eb8]" />
                          Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="size-4" />
                          Copiar
                        </>
                      )}
                    </Button>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    Este link só é exibido agora e pode ser usado uma única vez.
                    Copie e envie antes de fechar. Se precisar, gere um novo
                    convite: ele substitui os anteriores deste e-mail.
                  </p>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCreateAnother}
                >
                  Gerar outro convite
                </Button>

                <Button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="bg-[#6c3eb8] text-white hover:bg-[#5a32a0]"
                >
                  Concluir
                </Button>
              </DialogFooter>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Nova seção de inscrição</DialogTitle>
                <DialogDescription>
                  Gere um link exclusivo para uma universidade se cadastrar.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={onSubmit} noValidate className="space-y-5">
                {/* E-mail */}
                <div className="space-y-2">
                  <Label htmlFor={emailId}>E-mail da universidade *</Label>

                  <Input
                    id={emailId}
                    type="email"
                    autoComplete="off"
                    placeholder="contato../..universidade.edu.br"
                    aria-invalid={!!errors.email}
                    {...register("email", {
                      required: "Informe o e-mail da universidade.",
                      pattern: {
                        value: EMAIL_PATTERN,
                        message: "Informe um e-mail válido.",
                      },
                      maxLength: {
                        value: 254,
                        message: "O e-mail é muito longo.",
                      },
                    })}
                  />

                  {errors.email && (
                    <p className="text-xs text-destructive">
                      {errors.email.message}
                    </p>
                  )}

                  <p className="text-xs text-muted-foreground">
                    O cadastro será feito com este e-mail e ele não poderá ser
                    alterado pela universidade.
                  </p>
                </div>

                {/* Nome (opcional) */}
                <div className="space-y-2">
                  <Label htmlFor={nameId}>
                    Nome da universidade{" "}
                    <span className="text-muted-foreground">(opcional)</span>
                  </Label>

                  <Input
                    id={nameId}
                    autoComplete="off"
                    placeholder="Ex.: Universidade Estadual Vale do Acaraú"
                    aria-invalid={!!errors.universityName}
                    {...register("universityName", {
                      validate: (value) => {
                        const trimmed = value.trim();

                        if (trimmed === "") return true;
                        if (trimmed.length < 3) {
                          return "O nome deve ter ao menos 3 caracteres.";
                        }
                        if (trimmed.length > 150) {
                          return "O nome deve ter no máximo 150 caracteres.";
                        }

                        return true;
                      },
                    })}
                  />

                  {errors.universityName && (
                    <p className="text-xs text-destructive">
                      {errors.universityName.message}
                    </p>
                  )}
                </div>

                {/* Validade */}
                <div className="space-y-2">
                  <Label htmlFor={daysId}>Validade do link (dias) *</Label>

                  <Input
                    id={daysId}
                    type="number"
                    min="1"
                    max="30"
                    step="1"
                    aria-invalid={!!errors.expiresInDays}
                    {...register("expiresInDays", {
                      required: "Informe a validade do link.",
                      validate: (value) => {
                        const days = Number(value);

                        return (
                          (Number.isInteger(days) && days >= 1 && days <= 30) ||
                          "Informe um número inteiro entre 1 e 30."
                        );
                      },
                    })}
                  />

                  {errors.expiresInDays && (
                    <p className="text-xs text-destructive">
                      {errors.expiresInDays.message}
                    </p>
                  )}
                </div>

                {/* Erro da API */}
                {submitError && (
                  <p role="alert" className="text-sm text-destructive">
                    {submitError}
                  </p>
                )}

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpen(false)}
                    disabled={isSubmitting}
                  >
                    Cancelar
                  </Button>

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-[#6c3eb8] text-white hover:bg-[#5a32a0]"
                  >
                    {isSubmitting ? "Gerando..." : "Gerar convite"}
                  </Button>
                </DialogFooter>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
