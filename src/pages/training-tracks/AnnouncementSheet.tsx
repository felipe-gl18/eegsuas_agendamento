import { useEffect, useState } from "react";
import {
  BellIcon,
  CalendarIcon,
  Loader2Icon,
  MegaphoneIcon,
  RefreshCwIcon,
} from "lucide-react";

import { useAnnouncement } from "../../contexts/announcements/useAnnouncement";

import { Button } from "../../components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../../components/ui/sheet";

import { Alert, AlertDescription } from "../../components/ui/alert";
import { ScrollArea } from "../../components/ui/scroll-area";
import { Separator } from "../../components/ui/separator";

interface AnnouncementSheetProps {
  trackId: string;
}

export default function AnnouncementSheet({ trackId }: AnnouncementSheetProps) {
  const [open, setOpen] = useState(false);

  const { announcements, fetchAnnouncements, isLoading, error, clearError } =
    useAnnouncement();

  async function loadAnnouncements() {
    try {
      await fetchAnnouncements(trackId);
    } catch {
      // O context já disponibiliza a mensagem de erro.
    }
  }

  useEffect(() => {
    if (open) {
      loadAnnouncements();
    }
  }, [open, trackId]);

  function handleOpenChange(value: boolean) {
    setOpen(value);

    if (!value) {
      clearError();
    }
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger>
        <Button variant="outline" size="lg">
          <BellIcon />
          Comunicados
        </Button>
      </SheetTrigger>

      <SheetContent side="right" className="flex w-full flex-col sm:max-w-lg">
        <SheetHeader>
          <div className="flex items-center gap-2">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
              <MegaphoneIcon className="size-5 text-primary" />
            </div>

            <div>
              <SheetTitle>Comunicados</SheetTitle>
              <SheetDescription>
                Todos os comunicados desta formação.
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="flex items-center justify-between px-4">
          <p className="text-sm text-muted-foreground">
            {announcements.length} comunicado(s)
          </p>

          <Button
            variant="ghost"
            size="sm"
            onClick={loadAnnouncements}
            disabled={isLoading}
          >
            <RefreshCwIcon className={isLoading ? "animate-spin" : ""} />
            Atualizar
          </Button>
        </div>

        <Separator />

        <ScrollArea className="flex-1 px-4">
          <div className="space-y-4 pb-6">
            {isLoading && announcements.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16">
                <Loader2Icon className="size-8 animate-spin text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Carregando comunicados...
                </p>
              </div>
            ) : error ? (
              <div className="space-y-3 py-6">
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={loadAnnouncements}
                >
                  Tentar novamente
                </Button>
              </div>
            ) : announcements.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                <div className="flex size-14 items-center justify-center rounded-full bg-muted">
                  <MegaphoneIcon className="size-7 text-muted-foreground" />
                </div>

                <div>
                  <p className="font-medium">Nenhum comunicado ainda</p>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Os comunicados publicados aparecerão aqui.
                  </p>
                </div>
              </div>
            ) : (
              announcements.map((announcement) => (
                <article
                  key={announcement.id}
                  className="rounded-lg border p-4 space-y-3"
                >
                  <h3 className="font-semibold leading-tight">
                    {announcement.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
                    {announcement.content}
                  </p>

                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <CalendarIcon className="size-3.5" />
                    {new Date(announcement.createdAt).toLocaleDateString(
                      "pt-BR",
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
