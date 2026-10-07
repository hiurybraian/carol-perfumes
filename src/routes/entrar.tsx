import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getAuthStatusFn, signInFn } from "@/features/auth-functions";

export const Route = createFileRoute("/entrar")({
  loader: () => getAuthStatusFn(),
  component: SignIn,
});

function SignIn() {
  const { ready } = Route.useLoaderData();
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const credentials = {
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
      };
      const result = await signInFn({ data: credentials });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      await router.invalidate();
      await router.navigate({ to: "/admin" });
    } catch {
      setError("Não foi possível entrar. Confira a configuração da loja.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-secondary px-5 py-10">
      <div className="w-full max-w-md border border-border bg-card p-8 shadow-xl shadow-primary/10 sm:p-10">
        <Link to="/" className="brand-script">
          Carolaine Viana<small>consultora de beleza</small>
        </Link>
        <p className="eyebrow mt-12">Acesso exclusivo</p>
        <h1 className="font-display mt-2 text-4xl">Painel da Carolaine</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Entre para gerenciar os produtos Mary Kay da sua vitrine.
        </p>
        {!ready && (
          <p
            role="status"
            className="mt-6 border border-primary/25 bg-secondary px-4 py-3 text-sm leading-relaxed text-foreground"
          >
            O acesso administrativo está temporariamente indisponível porque o banco de dados da
            loja ainda não foi conectado. Seus dados de entrada não serão enviados.
          </p>
        )}
        {ready && (
          <form onSubmit={submit} className="mt-8 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" name="email" type="email" autoComplete="email" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" variant="flame" className="w-full" disabled={busy}>
              {busy ? "Aguarde..." : "Entrar"}
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}
