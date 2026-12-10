import { useState } from "react";
import { Loader2Icon, UserRoundIcon } from "lucide-react";

import { useTalentBank } from "../../contexts/talent-bank/useTalentBank";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import { Button } from "../../components/ui/button";

import EducationsEditor from "./EducationsEditor";
import ExperiencesEditor from "./ExperiencesEditor";
import PhotoUploader from "./PhotoUploader";
import ProfileForm from "./ProfileForm";
import SkillsEditor from "./SkillsEditor";

type Tab = "data" | "skills" | "experiences" | "educations";

interface MyProfileDialogProps {
  // Chamado ao fechar, para a listagem recarregar com os dados novos.
  onClose?: () => void;
}

export default function MyProfileDialog({ onClose }: MyProfileDialogProps) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("data");
  const [confirmingRemove, setConfirmingRemove] = useState(false);

  const { myProfile, isSaving, clearError, removeMyProfile } = useTalentBank();

  function handleOpenChange(value: boolean) {
    if (isSaving) return;

    setOpen(value);

    if (!value) {
      setTab("data");
      setConfirmingRemove(false);
      clearError();
      onClose?.();
    }
  }

  function handleTabChange(next: Tab) {
    setTab(next);
    clearError();
  }

  async function handleRemove() {
    const success = await removeMyProfile();
    if (success) setConfirmingRemove(false);
  }

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "data", label: "Dados" },
    { id: "skills", label: "Habilidades", count: myProfile?.skills.length },
    {
      id: "experiences",
      label: "Experiências",
      count: myProfile?.experiences.length,
    },
    {
      id: "educations",
      label: "Formações",
      count: myProfile?.educations.length,
    },
  ];

  return (
    <>
      <Button onClick={() => handleOpenChange(true)}>
        <UserRoundIcon />
        {myProfile ? "Meu perfil" : "Criar meu perfil"}
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[640px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold tracking-tight">
              {myProfile ? "Meu perfil" : "Criar perfil no banco de talentos"}
            </DialogTitle>

            <DialogDescription>
              {myProfile
                ? "Mantenha seus dados atualizados para ser encontrado por outros usuários."
                : "Preencha os dados abaixo. Depois de criar o perfil, você poderá enviar foto, habilidades, experiências e formações."}
            </DialogDescription>
          </DialogHeader>

          {!myProfile ? (
            <ProfileForm key="new" profile={null} />
          ) : (
            <div className="space-y-5">
              <PhotoUploader
                name={myProfile.user.name}
                photoUrl={myProfile.photoUrl}
              />

              <div
                role="tablist"
                className="flex gap-1 overflow-x-auto border-b"
              >
                {tabs.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={tab === item.id}
                    onClick={() => handleTabChange(item.id)}
                    className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
                      tab === item.id
                        ? "border-[#514949] text-[#514949]"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {item.label}
                    {item.count !== undefined && ` (${item.count})`}
                  </button>
                ))}
              </div>

              {tab === "data" && (
                <>
                  <ProfileForm key={myProfile.id} profile={myProfile} />

                  <div className="border-t pt-4">
                    {confirmingRemove ? (
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-destructive">
                          Isso apaga seu perfil, foto, habilidades, experiências
                          e formações. Deseja continuar?
                        </p>

                        <div className="flex shrink-0 gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            disabled={isSaving}
                            onClick={() => setConfirmingRemove(false)}
                          >
                            Cancelar
                          </Button>

                          <Button
                            type="button"
                            variant="destructive"
                            disabled={isSaving}
                            onClick={handleRemove}
                          >
                            {isSaving && (
                              <Loader2Icon className="animate-spin" />
                            )}
                            Sim, excluir
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setConfirmingRemove(true)}
                      >
                        Excluir meu perfil
                      </Button>
                    )}
                  </div>
                </>
              )}

              {tab === "skills" && <SkillsEditor skills={myProfile.skills} />}

              {tab === "experiences" && (
                <ExperiencesEditor experiences={myProfile.experiences} />
              )}

              {tab === "educations" && (
                <EducationsEditor educations={myProfile.educations} />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
