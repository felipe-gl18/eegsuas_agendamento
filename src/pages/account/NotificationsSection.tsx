import { Badge } from "../../components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Label } from "../../components/ui/label";
import { Switch } from "../../components/ui/switch";

const PREFERENCES = [
  {
    id: "announcements",
    label: "Comunicados das trilhas",
    description: "Receba por e-mail os comunicados das trilhas em que atua.",
  },
  {
    id: "sessions",
    label: "Lembretes de sessões",
    description: "Aviso por e-mail antes das sessões de formação.",
  },
  {
    id: "certificates",
    label: "Certificados",
    description: "Aviso quando um certificado for emitido para você.",
  },
];

// Ainda sem backend: as preferências não existem no schema.
export function NotificationsSection() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <CardTitle>Notificações por e-mail</CardTitle>
          <Badge variant="secondary">Em breve</Badge>
        </div>
        <CardDescription>
          Defina quais avisos você quer receber.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {PREFERENCES.map(({ id, label, description }) => (
          <div key={id} className="flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <Label htmlFor={id}>{label}</Label>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>
            <Switch id={id} defaultChecked disabled />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
