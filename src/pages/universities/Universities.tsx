import { CreateUniversityInvitation } from "./CreateUniversityInvitation";
import UniversitiesList from "./UniversitiesList";

export default function Universities() {
  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#514949]">
            Universidades
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Gerencie as universidades cadastradas na plataforma, consulte suas
            informações e acompanhe os representantes vinculados.
          </p>
        </div>

        <CreateUniversityInvitation />
      </div>

      {/* Listagem */}
      <UniversitiesList />
    </div>
  );
}
