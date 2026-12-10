import { useAuthentication } from "../../contexts/authentication/useAuthentication";
import CreateAdminDialog from "./CreateAdminDialog";
import UsersList from "./UsersList";

export default function Users() {
  const { isSuperAdmin } = useAuthentication();
  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#514949]">
            Usuários
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Gerencie os usuários cadastrados na plataforma, consulte informações
            e acompanhe seus perfis de acesso.
          </p>
        </div>

        {isSuperAdmin && <CreateAdminDialog />}
      </div>

      {/* Listagem */}
      <UsersList />
    </div>
  );
}
