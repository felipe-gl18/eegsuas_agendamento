import { useRef, useState, type ChangeEvent } from "react";
import {
  AlertCircleIcon,
  CheckCircle2Icon,
  DownloadIcon,
  FileSpreadsheetIcon,
  Loader2Icon,
  UploadIcon,
} from "lucide-react";

import { Alert, AlertDescription } from "../../components/ui/alert";
import { Button } from "../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";

import { useTrainingTracksImport } from "../../contexts/training-tracks-import/useTrainingTracksImport";
import type {
  PlanAxis,
  PlanSummary,
} from "../../contexts/training-tracks-import/types";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB (mesmo limite do backend)

interface TrainingTracksImportProps {
  /** Chamado depois que a importação é confirmada (ex.: recarregar a lista). */
  onImported?: () => void | Promise<void>;
}

const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Fortaleza",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function formatSession(startDate: string, endDate: string): string {
  const end = new Date(endDate).toLocaleTimeString("pt-BR", {
    timeZone: "America/Fortaleza",
    hour: "2-digit",
    minute: "2-digit",
  });

  return `${dateTimeFormatter.format(new Date(startDate))} – ${end}`;
}

function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

// --------------------------------------------------------------------------
// Subcomponentes
// --------------------------------------------------------------------------

function SummaryCards({ summary }: { summary: PlanSummary }) {
  const items = [
    { label: "Eixos", value: summary.axes, hint: `${summary.newAxes} novo(s)` },
    { label: "Formações", value: summary.tracks },
    { label: "Módulos", value: summary.modules },
    { label: "Sessões", value: summary.sessions },
    { label: "Carga total", value: `${summary.totalWorkloadHours}h` },
  ];

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      {items.map((item) => (
        <div key={item.label} className="rounded-lg border p-3 text-center">
          <p className="text-xl font-bold text-[#514949]">{item.value}</p>
          <p className="text-xs text-muted-foreground">{item.label}</p>
          {item.hint && (
            <p className="mt-0.5 text-[10px] text-muted-foreground">
              {item.hint}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

function PlanPreview({ axes }: { axes: PlanAxis[] }) {
  return (
    <div className="max-h-72 space-y-4 overflow-y-auto rounded-lg border p-3">
      {axes.map((axis) => (
        <div key={axis.name} className="space-y-2">
          <h4 className="text-sm font-semibold text-[#514949]">{axis.name}</h4>

          <div className="space-y-2 border-l-2 pl-3">
            {axis.tracks.map((track) => {
              const hours = track.modules.reduce(
                (sum, module) => sum + module.workloadHours,
                0,
              );

              return (
                <details key={track.name} className="group rounded-md border">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-2 text-sm">
                    <span className="min-w-0 truncate font-medium">
                      {track.name}
                    </span>

                    <span className="shrink-0 text-xs text-muted-foreground">
                      {pluralize(track.modules.length, "módulo", "módulos")} ·{" "}
                      {hours}h
                    </span>
                  </summary>

                  <div className="space-y-2 border-t p-2">
                    <p className="text-xs text-muted-foreground">
                      {track.description}
                    </p>

                    <ul className="space-y-2">
                      {track.modules.map((module) => (
                        <li key={module.order} className="text-xs">
                          <p className="font-medium">
                            {module.order}. {module.name}{" "}
                            <span className="font-normal text-muted-foreground">
                              ({module.workloadHours}h)
                            </span>
                          </p>

                          {module.sessions.length > 0 ? (
                            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-muted-foreground">
                              {module.sessions.map((session) => (
                                <li key={session.startDate}>
                                  {formatSession(
                                    session.startDate,
                                    session.endDate,
                                  )}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="mt-1 pl-1 text-muted-foreground">
                              Sem sessões agendadas.
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </details>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

// --------------------------------------------------------------------------
// Componente principal
// --------------------------------------------------------------------------

export default function TrainingTracksImport({
  onImported,
}: TrainingTracksImportProps) {
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const {
    currentImport,
    isSubmitting,
    error,
    uploadPlan,
    confirmImport,
    downloadTemplate,
    setCurrentImport,
    clearError,
  } = useTrainingTracksImport();

  const status = currentImport?.status;
  const isInvalid = status === "INVALID";
  const isReady = status === "READY_FOR_PREVIEW";
  const isConfirmed = status === "CONFIRMED";
  const showUploadStep = !currentImport || isInvalid;

  function resetState() {
    setFile(null);
    setFileError(null);
    setCurrentImport(null);
    clearError();

    if (inputRef.current) inputRef.current.value = "";
  }

  function handleOpenChange(value: boolean) {
    // Não deixa fechar enquanto envia ou confirma.
    if (!value && isSubmitting) return;

    setOpen(value);

    if (value) resetState();
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;

    clearError();
    setFileError(null);
    setCurrentImport(null);
    setFile(null);

    if (!selected) return;

    if (!selected.name.toLowerCase().endsWith(".xlsx")) {
      setFileError("Selecione um arquivo no formato .xlsx.");
      event.target.value = "";
      return;
    }

    if (selected.size > MAX_FILE_SIZE) {
      setFileError("O arquivo excede o limite de 5 MB.");
      event.target.value = "";
      return;
    }

    setFile(selected);
  }

  async function handleUpload() {
    if (!file) return;

    try {
      await uploadPlan(file);
    } catch {
      // O contexto já disponibiliza a mensagem de erro.
    }
  }

  async function handleConfirm() {
    if (!currentImport) return;

    try {
      await confirmImport(currentImport.id);
      await onImported?.();
    } catch {
      // O contexto já disponibiliza a mensagem de erro.
    }
  }

  async function handleDownloadTemplate() {
    setIsDownloading(true);

    try {
      await downloadTemplate();
    } catch {
      // O contexto já disponibiliza a mensagem de erro.
    } finally {
      setIsDownloading(false);
    }
  }

  const errors = currentImport?.errors ?? [];
  const errorCount = currentImport?.summary?.errorCount ?? errors.length;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <Button
        type="button"
        onClick={() => handleOpenChange(true)}
        className="bg-[#3B82F6] text-white hover:bg-[#2563EB]"
      >
        <FileSpreadsheetIcon className="mr-2 size-4" />
        Plano de formações
      </Button>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-[#514949]">
            Importar plano de formações
          </DialogTitle>

          <DialogDescription>
            Envie a planilha do plano anual. Você poderá conferir os dados antes
            de gravá-los no sistema.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {(error || fileError) && (
            <Alert variant="destructive" role="alert">
              <AlertCircleIcon />
              <AlertDescription>{fileError ?? error}</AlertDescription>
            </Alert>
          )}

          {/* ------------------------- Etapa 1: envio ------------------------ */}
          {showUploadStep && (
            <div className="space-y-3">
              <input
                ref={inputRef}
                type="file"
                accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                className="sr-only"
                onChange={handleFileChange}
                disabled={isSubmitting}
                aria-label="Selecionar planilha do plano de formações"
              />

              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={isSubmitting}
                className="flex w-full flex-col items-center gap-2 rounded-lg border border-dashed p-6 text-center transition-colors hover:bg-muted/50 disabled:pointer-events-none disabled:opacity-60"
              >
                <UploadIcon className="size-6 text-muted-foreground" />

                {file ? (
                  <span className="text-sm font-medium break-all">
                    {file.name}
                  </span>
                ) : (
                  <span className="text-sm font-medium">
                    Clique para selecionar a planilha (.xlsx)
                  </span>
                )}

                <span className="text-xs text-muted-foreground">
                  Tamanho máximo: 5 MB
                </span>
              </button>

              <Button
                type="button"
                variant="link"
                size="sm"
                className="h-auto p-0"
                onClick={handleDownloadTemplate}
                disabled={isDownloading || isSubmitting}
              >
                {isDownloading ? (
                  <Loader2Icon className="mr-1 size-3.5 animate-spin" />
                ) : (
                  <DownloadIcon className="mr-1 size-3.5" />
                )}
                Baixar modelo de planilha
              </Button>
            </div>
          )}

          {/* ------------------- Resultado: planilha inválida ----------------- */}
          {isInvalid && (
            <div className="space-y-2">
              <Alert variant="destructive" role="alert">
                <AlertCircleIcon />
                <AlertDescription>
                  Encontramos {pluralize(errorCount, "problema", "problemas")}{" "}
                  na planilha. Corrija o arquivo e envie novamente.
                </AlertDescription>
              </Alert>

              <ul className="max-h-60 space-y-1 overflow-y-auto rounded-lg border p-3 text-sm">
                {errors.map((item, index) => (
                  <li key={index} className="flex gap-2">
                    <span className="shrink-0 font-medium text-destructive">
                      {item.row ? `Linha ${item.row}` : "Arquivo"}
                      {item.column ? ` · ${item.column}` : ""}:
                    </span>
                    <span>{item.message}</span>
                  </li>
                ))}
              </ul>

              {errorCount > errors.length && (
                <p className="text-xs text-muted-foreground">
                  Exibindo os primeiros {errors.length} de {errorCount}{" "}
                  problemas.
                </p>
              )}
            </div>
          )}

          {/* ------------------------ Etapa 2: prévia ------------------------ */}
          {isReady && currentImport && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Arquivo:{" "}
                <span className="font-medium text-foreground">
                  {currentImport.fileName}
                </span>
              </p>

              {currentImport.summary && (
                <SummaryCards summary={currentImport.summary} />
              )}

              {currentImport.data && (
                <PlanPreview axes={currentImport.data.axes} />
              )}
            </div>
          )}

          {/* -------------------------- Confirmado --------------------------- */}
          {isConfirmed && (
            <div className="flex flex-col items-center gap-2 rounded-lg border p-6 text-center">
              <CheckCircle2Icon className="size-8 text-green-600" />
              <p className="text-sm font-medium">
                Plano de formações importado com sucesso.
              </p>

              {currentImport?.summary && (
                <p className="text-xs text-muted-foreground">
                  {pluralize(
                    currentImport.summary.tracks,
                    "formação",
                    "formações",
                  )}
                  {" · "}
                  {pluralize(
                    currentImport.summary.modules,
                    "módulo",
                    "módulos",
                  )}
                  {" · "}
                  {pluralize(
                    currentImport.summary.sessions,
                    "sessão",
                    "sessões",
                  )}
                </p>
              )}
            </div>
          )}
        </div>

        {/* ---------------------------- Ações ------------------------------- */}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {isConfirmed ? (
            <Button
              type="button"
              className="bg-[#3B82F6] text-white hover:bg-[#2563EB]"
              onClick={() => handleOpenChange(false)}
            >
              Concluir
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancelar
              </Button>

              {isReady && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetState}
                  disabled={isSubmitting}
                >
                  Enviar outro arquivo
                </Button>
              )}

              {showUploadStep && (
                <Button
                  type="button"
                  className="bg-[#3B82F6] text-white hover:bg-[#2563EB]"
                  onClick={handleUpload}
                  disabled={!file || isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2Icon className="animate-spin" />
                      Analisando...
                    </>
                  ) : (
                    "Analisar planilha"
                  )}
                </Button>
              )}

              {isReady && (
                <Button
                  type="button"
                  className="bg-[#3B82F6] text-white hover:bg-[#2563EB]"
                  onClick={handleConfirm}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2Icon className="animate-spin" />
                      Importando...
                    </>
                  ) : (
                    "Confirmar importação"
                  )}
                </Button>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
