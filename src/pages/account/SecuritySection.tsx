import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Alert, AlertDescription } from "../../components/ui/alert";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../../components/ui/alert-dialog";
import { Button, buttonVariants } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { useAccount } from "../../contexts/account/useAccount";

interface SecuritySectionProps {
  onAccountDeleted?: () => void;
}

export function SecuritySection({ onAccountDeleted }: SecuritySectionProps) {
  return (
    <div className="space-y-6">
      <ChangePasswordCard />
      <DeleteAccountCard onAccountDeleted={onAccountDeleted} />
    </div>
  );
}

// --------------------------------------------------------------------------
// Trocar senha
// --------------------------------------------------------------------------

function ChangePasswordCard() {
  const { changePassword, isSubmitting } = useAccount();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  // Mesmas regras do backend (ChangePasswordDto).
  function validate(): string | null {
    if (newPassword.length < 8) {
      return "A nova senha deve ter ao menos 8 caracteres.";
    }
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(newPassword)) {
      return "A nova senha deve conter letra maiúscula, minúscula e número.";
    }
    if (newPassword !== confirmNewPassword) {
      return "A confirmação da senha não confere.";
    }
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const message = validate();
    setValidationError(message);
    if (message) return;

    try {
      const result = await changePassword({
        currentPassword,
        newPassword,
        confirmNewPassword,
      });

      toast.success(result.message);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch {
      // A mensagem de erro já fica disponível em `error` no contexto.
    }
  }

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle>Senha</CardTitle>
          <CardDescription>
            Use uma senha com ao menos 8 caracteres, contendo letra maiúscula,
            minúscula e número.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="current-password">Senha atual</Label>
            <Input
              id="current-password"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="new-password">Nova senha</Label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirm-new-password">Confirmar nova senha</Label>
            <Input
              id="confirm-new-password"
              type="password"
              autoComplete="new-password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              required
            />
          </div>

          {validationError && (
            <p className="text-sm text-destructive">{validationError}</p>
          )}
        </CardContent>

        <CardFooter className="mt-6 justify-end">
          <Button
            type="submit"
            disabled={
              isSubmitting ||
              !currentPassword ||
              !newPassword ||
              !confirmNewPassword
            }
          >
            {isSubmitting && <Loader2 className="size-4 animate-spin" />}
            Alterar senha
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

// --------------------------------------------------------------------------
// Excluir conta
// --------------------------------------------------------------------------

function DeleteAccountCard({ onAccountDeleted }: SecuritySectionProps) {
  const { deleteAccount, isSubmitting, error, clearError } = useAccount();

  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");

  function handleOpenChange(next: boolean) {
    setOpen(next);

    if (!next) {
      setPassword("");
      clearError();
    }
  }

  async function handleDelete() {
    try {
      await deleteAccount({ password });

      toast.success("Conta excluída com sucesso.");
      setOpen(false);
      onAccountDeleted?.();
    } catch {
      // A mensagem de erro já fica disponível em `error` no contexto.
    }
  }

  return (
    <Card className="border-destructive/50">
      <CardHeader>
        <CardTitle className="text-destructive">Excluir conta</CardTitle>
        <CardDescription>
          Ao excluir sua conta, seus dados serão removidos permanentemente. Essa
          ação não pode ser desfeita.
        </CardDescription>
      </CardHeader>

      <CardFooter className="justify-end">
        <AlertDialog open={open} onOpenChange={handleOpenChange}>
          <AlertDialogTrigger>
            <Button variant="destructive">Excluir minha conta</Button>
          </AlertDialogTrigger>

          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
              <AlertDialogDescription>
                Confirme sua senha para excluir a conta definitivamente.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <div className="space-y-2">
              <Label htmlFor="delete-password">Senha</Label>
              <Input
                id="delete-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <AlertDialogFooter>
              <AlertDialogCancel disabled={isSubmitting}>
                Cancelar
              </AlertDialogCancel>
              <AlertDialogAction
                className={buttonVariants({ variant: "destructive" })}
                disabled={!password || isSubmitting}
                onClick={(event) => {
                  // Mantém o diálogo aberto até a resposta do servidor.
                  event.preventDefault();
                  void handleDelete();
                }}
              >
                {isSubmitting && <Loader2 className="size-4 animate-spin" />}
                Excluir conta
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardFooter>
    </Card>
  );
}
