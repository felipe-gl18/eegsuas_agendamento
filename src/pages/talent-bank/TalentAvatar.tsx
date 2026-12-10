import { useState } from "react";

import { getInitials } from "./talentBankUtils";

interface TalentAvatarProps {
  name: string;
  photoUrl: string | null;
  className?: string;
}

export default function TalentAvatar({
  name,
  photoUrl,
  className = "size-12",
}: TalentAvatarProps) {
  // Se a URL assinada expirar, cai para as iniciais em vez de mostrar imagem quebrada.
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const showPhoto = photoUrl && failedUrl !== photoUrl;

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#514949]/10 text-sm font-semibold text-[#514949] ${className}`}
    >
      {showPhoto ? (
        <img
          src={photoUrl}
          alt={`Foto de ${name}`}
          className="size-full object-cover"
          onError={() => setFailedUrl(photoUrl)}
        />
      ) : (
        getInitials(name)
      )}
    </div>
  );
}
