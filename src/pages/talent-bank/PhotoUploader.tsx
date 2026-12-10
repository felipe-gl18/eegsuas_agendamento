import { useRef, useState } from "react";
import { CameraIcon, Loader2Icon, Trash2Icon } from "lucide-react";

import { useTalentBank } from "../../contexts/talent-bank/useTalentBank";
import { Button } from "../../components/ui/button";

import TalentAvatar from "./TalentAvatar";

const MAX_PHOTO_SIZE = 5 * 1024 * 1024; // 5 MB
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

interface PhotoUploaderProps {
  name: string;
  photoUrl: string | null;
}

export default function PhotoUploader({ name, photoUrl }: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const { uploadMyPhoto, removeMyPhoto, isSaving } = useTalentBank();

  async function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    // Permite escolher o mesmo arquivo de novo depois.
    event.target.value = "";

    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setLocalError("Envie uma imagem JPG, PNG ou WebP.");
      return;
    }

    if (file.size > MAX_PHOTO_SIZE) {
      setLocalError("A imagem deve ter no máximo 5 MB.");
      return;
    }

    setLocalError(null);
    await uploadMyPhoto(file);
  }

  return (
    <div className="flex items-center gap-4">
      <TalentAvatar
        name={name}
        photoUrl={photoUrl}
        className="size-20 text-xl"
      />

      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSaving}
            onClick={() => inputRef.current?.click()}
          >
            {isSaving ? (
              <Loader2Icon className="animate-spin" />
            ) : (
              <CameraIcon />
            )}
            {photoUrl ? "Alterar foto" : "Enviar foto"}
          </Button>

          {photoUrl && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isSaving}
              onClick={() => {
                setLocalError(null);
                removeMyPhoto();
              }}
            >
              <Trash2Icon />
              Remover
            </Button>
          )}
        </div>

        <p className="text-xs text-muted-foreground">
          JPG, PNG ou WebP, até 5 MB.
        </p>

        {localError && (
          <p role="alert" className="text-xs text-destructive">
            {localError}
          </p>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        className="hidden"
        onChange={handleChange}
      />
    </div>
  );
}
