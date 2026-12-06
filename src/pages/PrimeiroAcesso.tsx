import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { KeyRound, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { descreverErroDaFunction } from "@/lib/erroFunction";

/**
 * Página do convite ao proprietário (function `convidar-proprietario`).
 * O e-mail traz `?c=<usuario>.<codigo>`; o código só é gasto quando a pessoa
 * aperta o botão, para leitores de e-mail que abrem links sozinhos não o
 * consumirem. A function devolve um link do Supabase que leva a /definir-senha.
 */
export default function PrimeiroAcesso() {
  const [params] = useSearchParams();
  const codigo = params.get("c") ?? "";
  const [abrindo, setAbrindo] = useState(false);
  const [erro, setErro] = useState<string | null>(codigo ? null : "Este link está incompleto.");

  async function abrir() {
    setAbrindo(true);
    setErro(null);
    const { data, error } = await supabase.functions.invoke("convidar-proprietario", {
      body: { acao: "abrir", c: codigo },
    });
    if (error || !data?.link) {
      setErro(await descreverErroDaFunction(error, "Não foi possível abrir o convite."));
      setAbrindo(false);
      return;
    }
    window.location.href = data.link as string;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/5 p-4">
      <div className="mb-8 w-48 md:w-64">
        <img src="/logo.png" alt="RIOS Hospedagens" className="w-full" />
      </div>
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto mb-1 rounded-full bg-primary/10 p-3 text-primary">
            <KeyRound className="h-6 w-6" aria-hidden />
          </div>
          <CardTitle className="text-2xl">Bem-vindo ao portal RIOS</CardTitle>
          <CardDescription>
            Crie a sua senha para acompanhar reservas, resultados, cobranças e manutenções do seu imóvel.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {erro && (
            <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {erro}
            </p>
          )}
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          {codigo && (
            <Button className="w-full" size="lg" onClick={abrir} disabled={abrindo}>
              {abrindo && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Criar minha senha
            </Button>
          )}
          <Link to="/login" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
            Já tenho senha · ir para a entrada
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
