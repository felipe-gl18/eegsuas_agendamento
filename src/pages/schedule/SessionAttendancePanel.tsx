import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  Pencil,
  QrCode,
  Square,
  XCircle,
} from "lucide-react";

import { Alert, AlertDescription } from "../../components/ui/alert";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Skeleton } from "../../components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import { useFormations } from "../../contexts/formations/useFormations";
import type { CheckInToken } from "../../contexts/formations/types";

/** Validade de cada token (segundos). */
const TOKEN_TTL_SECONDS = 120;
/** De quanto em quanto tempo o QR é trocado (deve ser < TTL). */
const ROTATE_EVERY_MS = 90_000;
/** Atualização da lista de presença enquanto a chamada está aberta. */
const POLL_EVERY_MS = 10_000;

interface SessionAttendancePanelProps {
  sessionId: string;
}

function formatTime(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function errorMessage(err: unknown, fallback: string) {
  return err instanceof Error && err.message ? err.message : fallback;
}

export function SessionAttendancePanel({
  sessionId,
}: SessionAttendancePanelProps) {
  const {
    attendances,
    isLoading,
    isSubmitting,
    createCheckInToken,
    revokeCheckInTokens,
    fetchSessionAttendances,
    updateAttendance,
  } = useFormations();

  const [isOpen, setIsOpen] = useState(false); // chamada aberta?
  const [checkInToken, setCheckInToken] = useState<CheckInToken | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [localError, setLocalError] = useState<string | null>(null);

  const rotateTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  /* ------------------------------ Geração do QR ----------------------------- */

  const generateToken = useCallback(async () => {
    const result = await createCheckInToken(sessionId, {
      ttlSeconds: TOKEN_TTL_SECONDS,
    });
    setCheckInToken(result);
  }, [createCheckInToken, sessionId]);

  const stopRotation = useCallback(() => {
    if (rotateTimer.current) {
      clearInterval(rotateTimer.current);
      rotateTimer.current = null;
    }
  }, []);

  const handleOpen = async () => {
    setLocalError(null);

    try {
      await generateToken();
      setIsOpen(true);

      stopRotation();
      rotateTimer.current = setInterval(() => {
        generateToken().catch((err) => {
          // Ex.: o encontro terminou. Para a rotação e avisa o instrutor.
          stopRotation();
          setIsOpen(false);
          setCheckInToken(null);
          setLocalError(
            errorMessage(err, "Não foi possível renovar o QR Code."),
          );
        });
      }, ROTATE_EVERY_MS);
    } catch (err) {
      setLocalError(errorMessage(err, "Não foi possível abrir a chamada."));
    }
  };

  const handleClose = async () => {
    setLocalError(null);
    stopRotation();

    try {
      await revokeCheckInTokens(sessionId);
    } catch (err) {
      setLocalError(errorMessage(err, "Não foi possível encerrar a chamada."));
      return;
    }

    setIsOpen(false);
    setCheckInToken(null);
    fetchSessionAttendances(sessionId).catch(() => undefined);
  };

  // Limpa o timer ao sair da tela (os tokens expiram sozinhos).
  useEffect(() => stopRotation, [stopRotation]);

  /* --------------------------- Contagem regressiva -------------------------- */

  useEffect(() => {
    if (!checkInToken) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [checkInToken]);

  const secondsLeft = checkInToken
    ? Math.max(
        0,
        Math.ceil((new Date(checkInToken.expiresAt).getTime() - now) / 1000),
      )
    : 0;

  /* ----------------------------- Lista de presença -------------------------- */

  useEffect(() => {
    fetchSessionAttendances(sessionId).catch(() => undefined);
  }, [fetchSessionAttendances, sessionId]);

  // Enquanto a chamada está aberta, atualiza a lista periodicamente.
  useEffect(() => {
    if (!isOpen) return;

    const id = setInterval(() => {
      fetchSessionAttendances(sessionId).catch(() => undefined);
    }, POLL_EVERY_MS);

    return () => clearInterval(id);
  }, [isOpen, fetchSessionAttendances, sessionId]);

  const handleToggle = async (attendanceId: string, isPresent: boolean) => {
    setLocalError(null);

    try {
      await updateAttendance(attendanceId, { isPresent });
    } catch (err) {
      setLocalError(
        errorMessage(err, "Não foi possível atualizar a presença."),
      );
    }
  };

  const presentCount = attendances.filter((a) => a.isPresent).length;

  /* --------------------------------- Render --------------------------------- */

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      {/* QR Code */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="size-5" />
            Chamada por QR Code
          </CardTitle>
          <CardDescription>
            Projete o QR Code para a turma. Ele é renovado automaticamente.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col items-center gap-4">
          {isOpen && checkInToken ? (
            <>
              <div className="rounded-lg border bg-white p-3">
                <img
                  src={checkInToken.qrCodeDataUrl}
                  alt="QR Code para registrar presença"
                  className="size-64"
                />
              </div>

              <p className="text-muted-foreground text-sm">
                Renova em{" "}
                <span className="text-foreground font-medium tabular-nums">
                  {secondsLeft}s
                </span>
              </p>

              <Button
                variant="destructive"
                className="w-full"
                onClick={handleClose}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Square className="size-4" />
                )}
                Encerrar chamada
              </Button>
            </>
          ) : (
            <>
              <div className="bg-muted text-muted-foreground flex size-64 items-center justify-center rounded-lg border border-dashed text-center text-sm">
                A chamada está fechada
              </div>

              <Button
                className="w-full"
                onClick={handleOpen}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <QrCode className="size-4" />
                )}
                Abrir chamada
              </Button>
            </>
          )}

          {localError && (
            <Alert variant="destructive">
              <AlertDescription>{localError}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Lista de presença */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de presença</CardTitle>
          <CardDescription>
            {presentCount} presente{presentCount === 1 ? "" : "s"} de{" "}
            {attendances.length} registro{attendances.length === 1 ? "" : "s"}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {isLoading && attendances.length === 0 ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : attendances.length === 0 ? (
            <p className="text-muted-foreground py-8 text-center text-sm">
              Nenhuma presença registrada neste encontro ainda.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Aluno</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Horário</TableHead>
                  <TableHead>Origem</TableHead>
                  <TableHead className="text-right">Ação</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {attendances.map((attendance) => (
                  <TableRow key={attendance.id}>
                    <TableCell>
                      <div className="font-medium">
                        {attendance.enrollment.user.name}
                      </div>
                      <div className="text-muted-foreground text-xs">
                        {attendance.enrollment.user.email}
                      </div>
                    </TableCell>

                    <TableCell>
                      {attendance.isPresent ? (
                        <Badge className="gap-1">
                          <CheckCircle2 className="size-3" />
                          Presente
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="gap-1">
                          <XCircle className="size-3" />
                          Ausente
                        </Badge>
                      )}
                    </TableCell>

                    <TableCell className="tabular-nums">
                      {formatTime(attendance.checkedInAt)}
                    </TableCell>

                    <TableCell>
                      {attendance.method === "QR_CODE" ? (
                        <Badge variant="outline" className="gap-1">
                          <QrCode className="size-3" />
                          QR Code
                        </Badge>
                      ) : attendance.method === "MANUAL" ? (
                        <Badge variant="outline" className="gap-1">
                          <Pencil className="size-3" />
                          Manual
                        </Badge>
                      ) : (
                        "—"
                      )}
                    </TableCell>

                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isSubmitting}
                        onClick={() =>
                          handleToggle(attendance.id, !attendance.isPresent)
                        }
                      >
                        {attendance.isPresent
                          ? "Marcar ausente"
                          : "Marcar presente"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
