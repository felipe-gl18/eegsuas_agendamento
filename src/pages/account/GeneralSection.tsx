import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type {
  AccountProfile,
  UpdateProfileDTO,
} from "../../contexts/account/types";
import { useAccount } from "../../contexts/account/useAccount";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Label } from "../../components/ui/label";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";

interface GeneralSectionProps {
  profile: AccountProfile;
}

export function GeneralSection({ profile }: GeneralSectionProps) {
  const { updateProfile, isSubmitting } = useAccount();

  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);

  const trimmedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  const isDirty =
    trimmedName !== profile.name || normalizedEmail !== profile.email;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Envia só o que mudou.
    const data: UpdateProfileDTO = {};
    if (trimmedName !== profile.name) data.name = trimmedName;
    if (normalizedEmail !== profile.email) data.email = normalizedEmail;

    try {
      await updateProfile(data);
      toast.success("Perfil atualizado com sucesso.");
    } catch {
      // A mensagem de erro já fica disponível em `error` no contexto.
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle>Dados pessoais</CardTitle>
            <CardDescription>
              Atualize seu nome e seu e-mail de acesso.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="account-name">Nome</Label>
              <Input
                id="account-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                minLength={3}
                maxLength={120}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="account-email">E-mail</Label>
              <Input
                id="account-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </CardContent>

          <CardFooter className="mt-6 justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              disabled={!isDirty || isSubmitting}
              onClick={() => {
                setName(profile.name);
                setEmail(profile.email);
              }}
            >
              Descartar
            </Button>
            <Button type="submit" disabled={!isDirty || isSubmitting}>
              {isSubmitting && <Loader2 className="size-4 animate-spin" />}
              Salvar alterações
            </Button>
          </CardFooter>
        </form>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Vínculos</CardTitle>
          <CardDescription>
            Informações definidas no cadastro. Para alterá-las, fale com um
            administrador.
          </CardDescription>
        </CardHeader>

        <CardContent className="grid gap-4 sm:grid-cols-2">
          <ReadOnlyField label="Ocupação" value={profile.occupation.name} />
          <ReadOnlyField
            label="Unidade"
            value={
              profile.unity.acronym
                ? `${profile.unity.name} (${profile.unity.acronym})`
                : profile.unity.name
            }
          />
          <ReadOnlyField
            label="Universidade"
            value={
              profile.university
                ? `${profile.university.name} (${profile.university.acronym})`
                : "Nenhuma"
            }
          />
          <ReadOnlyField
            label="Membro desde"
            value={new Date(profile.createdAt).toLocaleDateString("pt-BR")}
          />
        </CardContent>
      </Card>
    </div>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input value={value} disabled readOnly />
    </div>
  );
}
