import UnitiesList from "./UnitiesList";

export default function Unities() {
  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#514949]">
          Unidades
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Gerencie as unidades cadastradas na plataforma, consulte suas
          informações e acompanhe os membros e consultores vinculados.
        </p>
      </div>

      {/* Listagem */}
      <UnitiesList />
    </div>
  );
}
