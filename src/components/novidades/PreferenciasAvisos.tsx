import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Bell, BellOff, Mail, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { useSalvarPreferencias } from "@/hooks/useNovidades";
import type { PreferenciasDeAviso } from "@/lib/novidades";

/**
 * Por onde o proprietário quer ser avisado de cada novidade. No portal ele
 * sempre vê; aqui escolhe se também quer o e-mail e o WhatsApp.
 */

interface Contatos {
  email?: string | null;
  telefone?: string | null;
}

function Canal({
  icone,
  titulo,
  destino,
  semDestino,
  ligado,
  onMudar,
  id,
}: {
  icone: React.ReactNode;
  titulo: string;
  destino?: string | null;
  semDestino: string;
  ligado: boolean;
  onMudar: (v: boolean) => void;
  id: string;
}) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center gap-3 rounded-xl border bg-card p-3 transition-colors hover:bg-muted/50">
      <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg", ligado ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")} aria-hidden="true">
        {icone}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-foreground">{titulo}</span>
        <span className="block truncate text-xs text-muted-foreground">{destino || semDestino}</span>
      </span>
      <Switch id={id} checked={ligado} onCheckedChange={onMudar} />
    </label>
  );
}

export function DialogoAvisos({
  aberto,
  onFechar,
  preferencias,
  contatos,
}: {
  aberto: boolean;
  onFechar: () => void;
  preferencias: PreferenciasDeAviso;
  contatos: Contatos;
}) {
  const [email, setEmail] = useState(preferencias.email);
  const [whatsapp, setWhatsapp] = useState(preferencias.whatsapp);
  const salvar = useSalvarPreferencias();

  useEffect(() => {
    if (!aberto) return;
    setEmail(preferencias.email);
    setWhatsapp(preferencias.whatsapp);
  }, [aberto, preferencias.email, preferencias.whatsapp]);

  const mudou = email !== preferencias.email || whatsapp !== preferencias.whatsapp;

  const gravar = () =>
    salvar.mutate(
      { email, whatsapp },
      {
        onSuccess: () => {
          toast.success(!email && !whatsapp ? "Pronto: as novidades ficam só aqui no portal" : "Avisos atualizados");
          onFechar();
        },
        onError: () => toast.error("Não deu para gravar agora. Tente de novo."),
      },
    );

  return (
    <Dialog open={aberto} onOpenChange={(a) => !a && onFechar()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Avisos das novidades</DialogTitle>
          <DialogDescription>
            As novidades da RIOS ficam sempre aqui no portal. Escolha se também quer ser avisado a cada publicação.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Canal
            id="aviso-email"
            icone={<Mail className="h-5 w-5" />}
            titulo="E-mail"
            destino={contatos.email}
            semDestino="Sem e-mail no cadastro"
            ligado={email}
            onMudar={setEmail}
          />
          <Canal
            id="aviso-whatsapp"
            icone={<MessageCircle className="h-5 w-5" />}
            titulo="WhatsApp"
            destino={contatos.telefone}
            semDestino="Sem telefone no cadastro: fale com a equipe para incluir"
            ligado={whatsapp}
            onMudar={setWhatsapp}
          />
        </div>
        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" onClick={onFechar}>
            Fechar
          </Button>
          <Button onClick={gravar} disabled={!mudou || salvar.isPending}>
            {salvar.isPending ? "Gravando…" : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Resumo de como a pessoa é avisada, com o atalho para mudar. */
export function CartaoAvisos({ preferencias, onMudar, className }: { preferencias: PreferenciasDeAviso; onMudar: () => void; className?: string }) {
  const canais = [preferencias.email && "e-mail", preferencias.whatsapp && "WhatsApp"].filter(Boolean) as string[];
  const ligado = canais.length > 0;
  return (
    <section className={cn("rounded-2xl border bg-card p-4 shadow-sm", className)}>
      <div className="flex items-start gap-3">
        <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", ligado ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")} aria-hidden="true">
          {ligado ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-foreground">Seus avisos</h2>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            {ligado ? `A cada novidade você recebe um aviso por ${canais.join(" e ")}.` : "Você não recebe aviso por fora: as novidades ficam só aqui no portal."}
          </p>
        </div>
      </div>
      <Button variant="outline" size="sm" className="mt-3 w-full" onClick={onMudar}>
        Mudar avisos
      </Button>
    </section>
  );
}
