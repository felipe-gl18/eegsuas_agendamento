import { Badge } from "../../components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import type { AccountProfile, UserRole } from "../../contexts/account/types";

const ROLE_INFO: Record<UserRole, { label: string; description: string }> = {
  SUPER_ADMIN: {
    label: "Super Admnistrador",
    description:
      "Gerencia trilhas de formação, formadores, universidades e convites. Além de gerenciar administradores",
  },
  ADMIN: {
    label: "Administrador",
    description:
      "Gerencia trilhas de formação, formadores, universidades e convites.",
  },
  USER: {
    label: "Usuário",
    description:
      "Acessa as formações em que está inscrito e seus certificados.",
  },
};

interface RolesSectionProps {
  profile: AccountProfile;
}

export function RolesSection({ profile }: RolesSectionProps) {
  const role = ROLE_INFO[profile.role];
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Seu papel</CardTitle>
          <CardDescription>
            O papel define o que você pode fazer na plataforma e só pode ser
            alterado por um super administrador.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-2">
          <Badge variant={profile.role === "ADMIN" ? "default" : "secondary"}>
            {role.label}
          </Badge>
          <p className="text-sm text-muted-foreground">{role.description}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Vínculo institucional</CardTitle>
          <CardDescription>
            Universidade à qual sua conta está associada.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {profile.university ? (
            <div className="flex items-center gap-2">
              <Badge variant="outline">{profile.university.acronym}</Badge>
              <span className="text-sm">{profile.university.name}</span>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Você não está vinculado a nenhuma universidade.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
