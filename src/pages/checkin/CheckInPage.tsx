import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";

import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { useFormations } from "../../contexts/formations/useFormations";
// Ajuste o caminho para onde está o seu hook/contexto de formações.

type Status = "loading" | "success" | "error";

/**
 * Página aberta pelo link do QR Code: /check-in?token=XXXX
 *
 * IMPORTANTE: esta rota deve ficar atrás do seu guard de autenticação, que
 * precisa redirecionar para o login guardando a URL de destino e devolver o
 * aluno para /check-in?token=XXXX depois de entrar.
 */
export function CheckInPage() {
  const { checkIn } = useFormations();

  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState<string | null>(null);
  const [checkedInAt, setCheckedInAt] = useState<string | null>(null);

  // Evita chamar a API duas vezes no StrictMode (dev).
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const token = new URLSearchParams(window.location.search).get("token");

    if (!token) {
      setStatus("error");
      setMessage("Link inválido. Escaneie o QR Code exibido pelo instrutor.");
      return;
    }

    checkIn(token)
      .then((result) => {
        setCheckedInAt(result.checkedInAt);
        setStatus("success");
      })
      .catch((err: unknown) => {
        setStatus("error");
        setMessage(
          err instanceof Error && err.message
            ? err.message
            : "Não foi possível registrar sua presença.",
        );
      })
      .finally(() => {
        // Remove o token da barra de endereço.
        window.history.replaceState(null, "", window.location.pathname);
      });
  }, [checkIn]);

  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <Card className="w-full max-w-sm text-center">
        <CardHeader>
          {status === "loading" && (
            <>
              <Loader2 className="text-muted-foreground mx-auto size-12 animate-spin" />
              <CardTitle>Registrando sua presença…</CardTitle>
            </>
          )}

          {status === "success" && (
            <>
              <CheckCircle2 className="mx-auto size-12 text-green-600" />
              <CardTitle>Presença registrada!</CardTitle>
              <CardDescription>
                {checkedInAt
                  ? `Confirmada às ${new Date(checkedInAt).toLocaleTimeString(
                      "pt-BR",
                      { hour: "2-digit", minute: "2-digit" },
                    )}.`
                  : "Sua presença foi confirmada."}
              </CardDescription>
            </>
          )}

          {status === "error" && (
            <>
              <XCircle className="text-destructive mx-auto size-12" />
              <CardTitle>Não foi possível registrar</CardTitle>
              <CardDescription>{message}</CardDescription>
            </>
          )}
        </CardHeader>

        {status === "error" && (
          <CardContent className="space-y-2">
            <p className="text-muted-foreground text-sm">
              Se o QR Code expirou, escaneie novamente o código que está na
              tela.
            </p>
            <Button variant="outline" onClick={() => window.location.reload()}>
              Tentar novamente
            </Button>
          </CardContent>
        )}
      </Card>
    </main>
  );
}
