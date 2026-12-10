import { useEffect, useState } from "react";

import { useTalentBank } from "../../contexts/talent-bank/useTalentBank";

import MyProfileDialog from "./MyProfileDialog";
import TalentBankList from "./TalentBankList";

export default function TalentBank() {
  const { myProfile, hasLoadedMyProfile, fetchMyProfile } = useTalentBank();
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    fetchMyProfile().catch(() => {
      // Error is already handled by the context.
    });
  }, [fetchMyProfile]);

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#514949]">
            Banco de talentos
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Encontre profissionais cadastrados na plataforma e mantenha seu
            próprio perfil atualizado.
          </p>
        </div>

        <MyProfileDialog onClose={() => setRefreshKey((key) => key + 1)} />
      </div>

      {/* Convite para quem ainda não tem perfil */}
      {hasLoadedMyProfile && !myProfile && (
        <div className="rounded-xl border border-dashed bg-[#514949]/5 p-4 text-sm text-[#514949]">
          Você ainda não está no banco de talentos. Crie seu perfil para ser
          encontrado por outros usuários.
        </div>
      )}

      {/* Listagem */}
      <TalentBankList refreshKey={refreshKey} />
    </div>
  );
}
