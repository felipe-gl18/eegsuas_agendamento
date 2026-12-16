import { useState } from "react";
import { UserRoundIcon } from "lucide-react";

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
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);

  const showPhoto = photoUrl && failedUrl !== photoUrl;
  const isLoading = showPhoto && loadedUrl !== photoUrl;

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#514949]/10 text-sm font-semibold text-[#514949] ${className}`}
    >
      {showPhoto ? (
        <>
          {isLoading && (
            <UserRoundIcon className="absolute size-1/2 text-[#514949]/60" />
          )}

          <img
            src={photoUrl}
            alt={`Foto de ${name}`}
            className={`size-full object-cover ${
              isLoading ? "invisible" : "visible"
            }`}
            onLoad={() => setLoadedUrl(photoUrl)}
            onError={() => setFailedUrl(photoUrl)}
          />
        </>
      ) : (
        <UserRoundIcon className="size-1/2 text-[#514949]/60" />
      )}
    </div>
  );
}
