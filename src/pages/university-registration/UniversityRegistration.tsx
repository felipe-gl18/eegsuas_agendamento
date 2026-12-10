import { useEffect, useId } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import {
  Building2,
  GraduationCap,
  Upload,
  CheckCircle2,
  FileUp,
  Trash2,
} from "lucide-react";

import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { RadioGroup, RadioGroupItem } from "../../components/ui/radio-group";
import { useUniversity } from "../../contexts/universities/useUniversity";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const schema = z.object({
  token: z.string().min(20).max(100),

  name: z.string().trim().min(3, "Informe o nome da universidade.").max(150),

  acronym: z.string().trim().min(2, "Informe a sigla.").max(20),

  cnpj: z
    .string()
    .min(1, "Informe o CNPJ.")
    .refine(
      (value) => /^\d{14}$/.test(value.replace(/\D/g, "")),
      "CNPJ deve conter 14 dígitos.",
    ),

  type: z.enum(["PUBLIC", "PRIVATE"]),
  document: z
    .instanceof(File, {
      message: "Anexe o termo de vínculo institucional.",
    })
    .refine(
      (file) => file.type === "application/pdf",
      "O documento deve estar no formato PDF.",
    )
    .refine(
      (file) => file.size <= MAX_FILE_SIZE,
      "O documento deve ter no máximo 5 MB.",
    ),
});

type FormData = z.infer<typeof schema>;

function formatCNPJ(value: string) {
  return value
    .replace(/\D/g, "")
    .slice(0, 14)
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

function formatFileSize(bytes: number) {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export default function UniversityRegistration() {
  const fileInputId = useId();

  const { registerUniversity, isSubmitting } = useUniversity();

  const token = new URLSearchParams(window.location.search).get("token") ?? "";

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      token,
      name: "",
      acronym: "",
      cnpj: "",
      type: "PRIVATE",
      document: undefined,
    },
  });

  const selectedFile = watch("document");

  useEffect(() => {
    setValue("token", token);
  }, [token, setValue]);

  const onSubmit = async (data: FormData) => {
    try {
      await registerUniversity({
        token: data.token,
        name: data.name.trim(),
        acronym: data.acronym.trim(),
        cnpj: data.cnpj.replace(/\D/g, ""),
        type: data.type,
        document: data.document,
      });

      toast.success(
        "Sua universidade foi cadastrada e os documentos foram enviados para análise.",
      );
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : typeof error === "object" && error !== null && "message" in error
            ? String(error.message)
            : "Não foi possível concluir o cadastro.";

      console.log(message);
      toast.error(message);
    }
  };

  if (!token || token.length < 20 || token.length > 100) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md space-y-3 text-center">
          <Building2 className="mx-auto size-12 text-destructive" />

          <h1 className="text-xl font-bold">Convite inválido</h1>

          <p className="text-sm text-muted-foreground">
            O link de cadastro não possui um token válido. Solicite um novo
            convite à secretaria.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 px-4 py-10">
      <div className="mx-auto max-w-3xl space-y-8">
        {/* Cabeçalho */}
        <div className="space-y-3 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#ede5fa] text-[#6c3eb8]">
            <GraduationCap className="size-7" />
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#514949]">
            Cadastro de Universidade
          </h1>

          <p className="mx-auto max-w-xl text-sm text-muted-foreground">
            Preencha os dados institucionais e envie o termo de vínculo para
            concluir seu cadastro na plataforma.
          </p>
        </div>

        {/* Formulário */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6 rounded-xl border bg-background p-6 shadow-sm sm:p-8"
        >
          <input type="hidden" {...register("token")} />

          {/* Dados institucionais */}
          <section className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-[#514949]">
                Dados institucionais
              </h2>

              <p className="text-sm text-muted-foreground">
                Informe os dados oficiais da universidade.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Nome / Razão Social *</Label>

              <Input
                id="name"
                placeholder="Nome completo ou razão social"
                maxLength={150}
                {...register("name")}
              />

              {errors.name && (
                <p className="text-sm text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="acronym">Sigla *</Label>

                <Input
                  id="acronym"
                  placeholder="Ex.: UFC"
                  maxLength={20}
                  {...register("acronym")}
                />

                {errors.acronym && (
                  <p className="text-sm text-destructive">
                    {errors.acronym.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="cnpj">CNPJ *</Label>

                <Controller
                  control={control}
                  name="cnpj"
                  render={({ field }) => (
                    <Input
                      id="cnpj"
                      placeholder="00.000.000/0000-00"
                      value={formatCNPJ(field.value || "")}
                      onChange={(event) => field.onChange(event.target.value)}
                    />
                  )}
                />

                {errors.cnpj && (
                  <p className="text-sm text-destructive">
                    {errors.cnpj.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <Label>Tipo de instituição *</Label>

              <Controller
                control={control}
                name="type"
                render={({ field }) => (
                  <RadioGroup
                    value={field.value}
                    onValueChange={field.onChange}
                    className="grid gap-3 sm:grid-cols-2"
                  >
                    <label
                      htmlFor="public"
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 ${
                        field.value === "PUBLIC"
                          ? "border-[#6c3eb8] bg-[#f3edfc]/50"
                          : "border-border"
                      }`}
                    >
                      <RadioGroupItem value="PUBLIC" id="public" />

                      <div>
                        <p className="text-sm font-medium">Pública</p>
                        <p className="text-xs text-muted-foreground">
                          Instituição pública
                        </p>
                      </div>
                    </label>

                    <label
                      htmlFor="private"
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 ${
                        field.value === "PRIVATE"
                          ? "border-[#6c3eb8] bg-[#f3edfc]/50"
                          : "border-border"
                      }`}
                    >
                      <RadioGroupItem value="PRIVATE" id="private" />

                      <div>
                        <p className="text-sm font-medium">Privada</p>
                        <p className="text-xs text-muted-foreground">
                          Instituição particular
                        </p>
                      </div>
                    </label>
                  </RadioGroup>
                )}
              />
            </div>
          </section>

          <div className="border-t" />

          {/* Documento */}
          <section className="space-y-4 rounded-xl">
            <div>
              <h2 className="text-lg font-semibold text-[#514949]">
                Documento institucional
              </h2>

              <p className="text-sm text-muted-foreground">
                Anexe o termo de vínculo institucional assinado.
              </p>
            </div>

            <div className="space-y-2">
              <Controller
                control={control}
                name="document"
                render={({ field: { value, onChange, onBlur, ref } }) => {
                  const file = value instanceof File ? value : undefined;

                  return (
                    <>
                      <div className="flex items-stretch gap-2">
                        <label
                          htmlFor={fileInputId}
                          className={`flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${
                            file
                              ? "border-solid border-[#6c3eb8]/40 bg-[#f3edfc]/50"
                              : "border-dashed border-border hover:border-[#6c3eb8] hover:bg-[#f3edfc]/50"
                          }`}
                        >
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#ede5fa] text-[#6c3eb8]">
                            {file ? (
                              <CheckCircle2 className="size-4" />
                            ) : (
                              <Upload className="size-4" />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            {file ? (
                              <>
                                <p className="truncate text-sm font-medium">
                                  {file.name}
                                </p>

                                <p className="text-xs text-muted-foreground">
                                  {formatFileSize(file.size)} · Clique para
                                  trocar o arquivo
                                </p>
                              </>
                            ) : (
                              <>
                                <p className="text-sm font-medium">
                                  Selecionar documento
                                </p>

                                <p className="truncate text-xs text-muted-foreground">
                                  Termo de vínculo institucional · PDF até 5 MB
                                </p>
                              </>
                            )}
                          </div>

                          <FileUp className="size-4 shrink-0 text-muted-foreground" />
                        </label>

                        {file && (
                          <button
                            type="button"
                            onClick={() => onChange(undefined)}
                            aria-label="Remover documento"
                            className="flex shrink-0 items-center justify-center rounded-lg border border-border px-3 text-muted-foreground transition-colors hover:border-destructive hover:text-destructive"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        )}
                      </div>

                      <Input
                        id={fileInputId}
                        type="file"
                        accept=".pdf,application/pdf"
                        className="sr-only"
                        ref={ref}
                        onBlur={onBlur}
                        aria-label="Termo de vínculo institucional"
                        aria-invalid={!!errors.document}
                        onChange={(event) => {
                          const selected = event.target.files?.[0];

                          onChange(selected);

                          event.target.value = "";
                        }}
                      />
                    </>
                  );
                }}
              />

              {errors.document && (
                <p className="text-sm text-destructive">
                  {errors.document.message?.toString()}
                </p>
              )}
            </div>
          </section>

          {/* Botão */}
          <div className="border-t pt-5">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#6c3eb8] hover:bg-[#59309d]"
            >
              {isSubmitting ? "Enviando cadastro..." : "Concluir cadastro"}
            </Button>

            <p className="mt-3 text-center text-xs text-muted-foreground">
              Confira todas as informações antes de concluir o cadastro.
            </p>
          </div>
        </form>

        <p className="text-center text-xs text-muted-foreground">
          Plataforma EGSUAS
        </p>
      </div>
    </div>
  );
}
