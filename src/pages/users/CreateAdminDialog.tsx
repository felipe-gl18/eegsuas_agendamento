import { useEffect, useState } from "react";
import { AlertCircleIcon, Loader2Icon, UserPlusIcon } from "lucide-react";

import { useUsers } from "../../contexts/users/useUsers";
import { useAuthentication } from "../../contexts/authentication/useAuthentication";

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

const MIN_NAME_LENGTH = 3;
const MIN_PASSWORD_LENGTH = 8;
const CPF_LENGTH = 11;

const SELECT_CLASSNAME =
  "h-9 w-full rounded-md border bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60";

interface CreateAdminDialogProps {
  onSuccess?: () => void;
}

interface FormState {
  name: string;
  email: string;
  password: string;
  cpf: string;
  unityId: string;
  occupationId: string;
}

const INITIAL_FORM: FormState = {
  name: "",
  email: "",
  password: "",
  cpf: "",
  unityId: "",
  occupationId: "",
};

const onlyDigits = (value: string) => value.replace(/\D/g, "");

export default function CreateAdminDialog({
  onSuccess,
}: CreateAdminDialogProps) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [validationError, setValidationError] = useState<string | null>(null);

  const { createAdmin, isSubmitting, error, clearError } = useUsers();

  const { unities, occupations, isLoadingOptions, fetchRegistrationOptions } =
    useAuthentication();

  const displayedError = validationError ?? error;

  // ------------------------------------------------------------------------
  // Load unities and occupations when the dialog opens
  // ------------------------------------------------------------------------

  useEffect(() => {
    if (!open) return;
    if (unities.length > 0 && occupations.length > 0) return;

    fetchRegistrationOptions().catch(() => {
      // Erro já tratado pelo contexto.
    });
  }, [open, unities.length, occupations.length, fetchRegistrationOptions]);

  // ------------------------------------------------------------------------
  // Form
  // ------------------------------------------------------------------------

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setValidationError(null);
    if (error) clearError();
  }

  function validate(): string | null {
    if (form.name.trim().length < MIN_NAME_LENGTH) {
      return `O nome deve ter pelo menos ${MIN_NAME_LENGTH} caracteres.`;
    }

    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      return "Informe um e-mail válido.";
    }

    if (onlyDigits(form.cpf).length !== CPF_LENGTH) {
      return "O CPF deve ter 11 dígitos.";
    }

    if (form.password.length < MIN_PASSWORD_LENGTH) {
      return `A senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
    }

    if (!form.unityId) return "Selecione a unidade.";
    if (!form.occupationId) return "Selecione a ocupação.";

    return null;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const message = validate();

    if (message) {
      setValidationError(message);
      return;
    }

    try {
      await createAdmin({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        cpf: onlyDigits(form.cpf),
        unityId: form.unityId,
        occupationId: form.occupationId,
      });

      setOpen(false);
      setForm(INITIAL_FORM);

      onSuccess?.();
    } catch {
      // Erro já tratado pelo contexto; o dialog continua aberto.
    }
  }

  // ------------------------------------------------------------------------
  // Dialog
  // ------------------------------------------------------------------------

  function handleOpenChange(value: boolean) {
    if (isSubmitting) return;

    setOpen(value);

    if (!value) {
      setForm(INITIAL_FORM);
      setValidationError(null);
      clearError();
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger>
        <Button>
          <UserPlusIcon />
          Criar administrador
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold tracking-tight">
            Criar administrador
          </DialogTitle>

          <DialogDescription>
            Preencha os dados abaixo. O usuário será criado com permissão de
            administrador.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 py-2">
          {/* Error */}
          {displayedError && (
            <Alert variant="destructive" role="alert">
              <AlertCircleIcon />
              <AlertDescription>{displayedError}</AlertDescription>
            </Alert>
          )}

          {/* Name */}
          <div className="space-y-1.5">
            <label htmlFor="admin-name" className="text-sm font-medium">
              Nome
            </label>
            <Input
              id="admin-name"
              value={form.name}
              onChange={(event) => setField("name", event.target.value)}
              placeholder="Nome completo"
              autoComplete="off"
              autoFocus
              disabled={isSubmitting}
            />
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label htmlFor="admin-email" className="text-sm font-medium">
              E-mail
            </label>
            <Input
              id="admin-email"
              type="email"
              value={form.email}
              onChange={(event) => setField("email", event.target.value)}
              placeholder="email@exemplo.com"
              autoComplete="off"
              disabled={isSubmitting}
            />
          </div>

          {/* CPF */}
          <div className="space-y-1.5">
            <label htmlFor="admin-cpf" className="text-sm font-medium">
              CPF
            </label>
            <Input
              id="admin-cpf"
              inputMode="numeric"
              value={form.cpf}
              onChange={(event) => setField("cpf", event.target.value)}
              placeholder="000.000.000-00"
              autoComplete="off"
              disabled={isSubmitting}
            />
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label htmlFor="admin-password" className="text-sm font-medium">
              Senha
            </label>
            <Input
              id="admin-password"
              type="password"
              value={form.password}
              onChange={(event) => setField("password", event.target.value)}
              placeholder={`Mínimo de ${MIN_PASSWORD_LENGTH} caracteres`}
              autoComplete="new-password"
              disabled={isSubmitting}
            />
          </div>

          {/* Unity */}
          <div className="space-y-1.5">
            <label htmlFor="admin-unity" className="text-sm font-medium">
              Unidade
            </label>
            <select
              id="admin-unity"
              value={form.unityId}
              onChange={(event) => setField("unityId", event.target.value)}
              disabled={isSubmitting || isLoadingOptions}
              className={SELECT_CLASSNAME}
            >
              <option value="">
                {isLoadingOptions ? "Carregando..." : "Selecione a unidade"}
              </option>
              {unities.map((unity) => (
                <option key={unity.id} value={unity.id}>
                  {unity.acronym
                    ? `${unity.acronym} - ${unity.name}`
                    : unity.name}
                </option>
              ))}
            </select>
          </div>

          {/* Occupation */}
          <div className="space-y-1.5">
            <label htmlFor="admin-occupation" className="text-sm font-medium">
              Ocupação
            </label>
            <select
              id="admin-occupation"
              value={form.occupationId}
              onChange={(event) => setField("occupationId", event.target.value)}
              disabled={isSubmitting || isLoadingOptions}
              className={SELECT_CLASSNAME}
            >
              <option value="">
                {isLoadingOptions ? "Carregando..." : "Selecione a ocupação"}
              </option>
              {occupations.map((occupation) => (
                <option key={occupation.id} value={occupation.id}>
                  {occupation.name}
                </option>
              ))}
            </select>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => handleOpenChange(false)}
            >
              Cancelar
            </Button>

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2Icon className="animate-spin" />}
              Criar administrador
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
