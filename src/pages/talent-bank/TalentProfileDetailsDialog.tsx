import type { ReactNode } from "react";
import {
  ExternalLinkIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from "lucide-react";

import type { TalentProfile } from "../../contexts/talent-bank/types";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";

import TalentAvatar from "./TalentAvatar";
import {
  MODALITY_LABELS,
  SKILL_LEVEL_LABELS,
  STATUS_LABELS,
  STATUS_STYLES,
  formatLocation,
  formatPeriod,
} from "./talentBankUtils";

interface TalentProfileDetailsDialogProps {
  profile: TalentProfile | null;
  onOpenChange: (open: boolean) => void;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2 border-t pt-4">
      <h4 className="text-sm font-semibold text-[#514949]">{title}</h4>
      {children}
    </section>
  );
}

function ExternalLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className="inline-flex items-center gap-1.5 text-sm text-blue-700 hover:underline"
    >
      <ExternalLinkIcon className="size-3.5" />
      {label}
    </a>
  );
}

export default function TalentProfileDetailsDialog({
  profile,
  onOpenChange,
}: TalentProfileDetailsDialogProps) {
  const location = profile ? formatLocation(profile.city, profile.state) : "";

  return (
    <Dialog open={profile !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[640px]">
        {profile && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-4">
                <TalentAvatar
                  name={profile.user.name}
                  photoUrl={profile.photoUrl}
                  className="size-20 text-xl"
                />

                <div className="min-w-0 space-y-1 text-left">
                  <DialogTitle className="truncate text-xl font-bold tracking-tight">
                    {profile.user.name}
                  </DialogTitle>

                  <DialogDescription>
                    {profile.headline || "Sem título profissional"}
                  </DialogDescription>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS_STYLES[profile.status]}`}
                    >
                      {STATUS_LABELS[profile.status]}
                    </span>

                    {profile.workModality && (
                      <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                        {MODALITY_LABELS[profile.workModality]}
                      </span>
                    )}

                    {profile.availableForRelocation && (
                      <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                        Aceita mudança
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-4">
              {/* Contato */}
              <div className="space-y-2 text-sm text-muted-foreground">
                {location && (
                  <div className="flex items-center gap-2">
                    <MapPinIcon className="size-4 shrink-0" />
                    <span>{location}</span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <MailIcon className="size-4 shrink-0" />
                  <a
                    href={`mailto:${profile.user.email}`}
                    className="truncate hover:underline"
                  >
                    {profile.user.email}
                  </a>
                </div>

                {profile.phone && (
                  <div className="flex items-center gap-2">
                    <PhoneIcon className="size-4 shrink-0" />
                    <span>{profile.phone}</span>
                  </div>
                )}
              </div>

              {(profile.linkedinUrl ||
                profile.lattesUrl ||
                profile.portfolioUrl) && (
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  {profile.linkedinUrl && (
                    <ExternalLink href={profile.linkedinUrl} label="LinkedIn" />
                  )}
                  {profile.lattesUrl && (
                    <ExternalLink href={profile.lattesUrl} label="Lattes" />
                  )}
                  {profile.portfolioUrl && (
                    <ExternalLink
                      href={profile.portfolioUrl}
                      label="Portfólio"
                    />
                  )}
                </div>
              )}

              {profile.bio && (
                <Section title="Sobre">
                  <p className="whitespace-pre-line text-sm">{profile.bio}</p>
                </Section>
              )}

              {profile.skills.length > 0 && (
                <Section title="Habilidades">
                  <div className="flex flex-wrap gap-2">
                    {profile.skills.map((skill) => (
                      <span
                        key={skill.id}
                        className="rounded-full bg-[#514949]/10 px-3 py-1 text-xs font-medium text-[#514949]"
                      >
                        {skill.name} · {SKILL_LEVEL_LABELS[skill.level]}
                      </span>
                    ))}
                  </div>
                </Section>
              )}

              {profile.experiences.length > 0 && (
                <Section title="Experiências">
                  <ul className="space-y-3">
                    {profile.experiences.map((experience) => (
                      <li key={experience.id}>
                        <p className="text-sm font-semibold">
                          {experience.role}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {experience.company}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatPeriod(
                            experience.startDate,
                            experience.endDate,
                          )}
                        </p>
                        {experience.description && (
                          <p className="mt-1 whitespace-pre-line text-sm">
                            {experience.description}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </Section>
              )}

              {profile.educations.length > 0 && (
                <Section title="Formação acadêmica">
                  <ul className="space-y-3">
                    {profile.educations.map((education) => (
                      <li key={education.id}>
                        <p className="text-sm font-semibold">
                          {education.course}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {education.institution}
                          {education.degree ? ` · ${education.degree}` : ""}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatPeriod(
                            education.startDate,
                            education.endDate,
                            "Em andamento",
                          )}
                        </p>
                      </li>
                    ))}
                  </ul>
                </Section>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
