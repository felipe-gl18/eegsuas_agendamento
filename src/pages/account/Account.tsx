import { useEffect, useState } from "react";
import {
  Bell,
  Settings,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";

import { GeneralSection } from "./GeneralSection";
import { NotificationsSection } from "./NotificationsSection";
import { RolesSection } from "./RolesSection";
import { SecuritySection } from "./SecuritySection";
import { Separator } from "../../components/ui/separator";
import { Button } from "../../components/ui/button";
import { Alert, AlertDescription } from "../../components/ui/alert";
import { useAccount } from "../../contexts/account/useAccount";
import { Skeleton } from "../../components/ui/skeleton";

type SectionId = "notifications" | "security" | "roles" | "general";

interface SectionItem {
  id: SectionId;
  label: string;
  description: string;
  icon: LucideIcon;
}

const SECTIONS: SectionItem[] = [
  {
    id: "notifications",
    label: "Notificações",
    description: "Escolha como você quer ser avisado.",
    icon: Bell,
  },
  {
    id: "security",
    label: "Acesso e segurança",
    description: "Gerencie sua senha e o acesso à sua conta.",
    icon: ShieldCheck,
  },
  {
    id: "roles",
    label: "Papéis de usuários",
    description: "Veja seu papel e seus vínculos na plataforma.",
    icon: Users,
  },
  {
    id: "general",
    label: "Geral",
    description: "Seus dados pessoais e vínculos.",
    icon: Settings,
  },
];

interface AccountPageProps {
  /** Chamado após a exclusão da conta (ex.: logout + redirecionar para o login). */
  onAccountDeleted?: () => void;
}

export function AccountPage({ onAccountDeleted }: AccountPageProps) {
  const { profile, error, clearError, fetchProfile } = useAccount();

  const [active, setActive] = useState<SectionId>("general");

  useEffect(() => {
    void fetchProfile();
  }, [fetchProfile]);

  const current = SECTIONS.find((section) => section.id === active)!;

  function handleSelect(id: SectionId) {
    setActive(id);
    // Não limpa se for erro de carregamento do perfil (precisamos do "Tentar novamente").
    if (profile) clearError();
  }

  function renderSection() {
    switch (active) {
      case "notifications":
        return <NotificationsSection />;
      case "security":
        return <SecuritySection onAccountDeleted={onAccountDeleted} />;
      case "roles":
        return profile ? (
          <RolesSection profile={profile} />
        ) : (
          <ProfileFallback />
        );
      case "general":
        return profile ? (
          <GeneralSection profile={profile} />
        ) : (
          <ProfileFallback />
        );
    }
  }

  return (
    <div className="mx-auto w-full  space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Minha conta</h1>
        <p className="text-sm text-muted-foreground">
          Gerencie suas informações e preferências.
        </p>
      </div>

      <Separator />

      <div className="flex flex-col gap-6 md:flex-row">
        <nav
          aria-label="Seções da conta"
          className="flex gap-1 overflow-x-auto md:w-56 md:shrink-0 md:flex-col md:overflow-visible"
        >
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              variant={active === id ? "secondary" : "ghost"}
              className="shrink-0 justify-start"
              aria-current={active === id ? "page" : undefined}
              onClick={() => handleSelect(id)}
            >
              <Icon className="size-4" />
              {label}
            </Button>
          ))}
        </nav>

        {/* Divisão de cima a baixo (desktop) / horizontal (mobile) */}
        <Separator className="md:hidden" />
        <Separator
          orientation="vertical"
          className="hidden self-stretch md:block data-[orientation=vertical]:h-auto"
        />

        <section className="min-w-0 flex-1 space-y-6">
          <div>
            <h2 className="text-lg font-semibold">{current.label}</h2>
            <p className="text-sm text-muted-foreground">
              {current.description}
            </p>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {renderSection()}
        </section>
      </div>
    </div>
  );
}

function ProfileFallback() {
  const { error, isLoading, fetchProfile } = useAccount();

  if (error && !isLoading) {
    return (
      <Button variant="outline" onClick={() => void fetchProfile()}>
        Tentar novamente
      </Button>
    );
  }

  return (
    <div className="space-y-4">
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  );
}
