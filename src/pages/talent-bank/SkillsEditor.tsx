import { useState } from "react";
import { Loader2Icon, PlusIcon, Trash2Icon } from "lucide-react";

import { useTalentBank } from "../../contexts/talent-bank/useTalentBank";
import type { SkillLevel, TalentSkill } from "../../contexts/talent-bank/types";

import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";

import ErrorAlert from "./ErrorAlert";
import { SELECT_CLASSNAME, SKILL_LEVEL_LABELS } from "./talentBankUtils";

export default function SkillsEditor({ skills }: { skills: TalentSkill[] }) {
  const { addSkill, updateSkill, removeSkill, isSaving, error } =
    useTalentBank();

  const [name, setName] = useState("");
  const [level, setLevel] = useState<SkillLevel>("INTERMEDIATE");

  async function handleAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving || !name.trim()) return;

    const success = await addSkill({ name: name.trim(), level });
    if (success) setName("");
  }

  return (
    <div className="space-y-4">
      <ErrorAlert message={error} />

      <form onSubmit={handleAdd} className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Ex: Gestão de projetos"
          maxLength={100}
          disabled={isSaving}
          aria-label="Nome da habilidade"
        />

        <select
          value={level}
          onChange={(event) => setLevel(event.target.value as SkillLevel)}
          disabled={isSaving}
          className={`${SELECT_CLASSNAME} sm:w-[170px]`}
          aria-label="Nível"
        >
          {Object.entries(SKILL_LEVEL_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <Button type="submit" disabled={isSaving || !name.trim()}>
          {isSaving ? <Loader2Icon className="animate-spin" /> : <PlusIcon />}
          Adicionar
        </Button>
      </form>

      {skills.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nenhuma habilidade cadastrada.
        </p>
      ) : (
        <ul className="space-y-2">
          {skills.map((skill) => (
            <li
              key={skill.id}
              className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2"
            >
              <span className="min-w-0 truncate text-sm font-medium">
                {skill.name}
              </span>

              <div className="flex shrink-0 items-center gap-1">
                <select
                  value={skill.level}
                  onChange={(event) =>
                    updateSkill(skill.id, {
                      level: event.target.value as SkillLevel,
                    })
                  }
                  disabled={isSaving}
                  className={`${SELECT_CLASSNAME} w-[150px]`}
                  aria-label={`Nível de ${skill.name}`}
                >
                  {Object.entries(SKILL_LEVEL_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  title="Remover habilidade"
                  disabled={isSaving}
                  onClick={() => removeSkill(skill.id)}
                >
                  <Trash2Icon className="size-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
