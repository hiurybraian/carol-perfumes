import { useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { Plus, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatBRL } from "@/lib/perfumes";
import { getAdminProductsFn, saveProductFn, type AdminProduct, type ProductInput } from "@/features/catalog-functions";
import { signOutFn } from "@/features/auth-functions";

export const Route = createFileRoute("/_authenticated/admin")({
  loader: () => getAdminProductsFn(),
  component: Admin,
});

const empty: ProductInput = {
  name: "", brand: "", family: "Floral", concentration: "EDP", volumeMl: 50,
  price: 0, stock: 0, description: "", image: "",
  notes: { top: "", heart: "", base: "" }, published: false,
};

function Admin() {
  const products = Route.useLoaderData();
  const { user } = Route.useRouteContext();
  const router = useRouter();
  const [form, setForm] = useState<ProductInput>({ ...empty });
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);

  function edit(product: AdminProduct) {
    setForm({ id: product.id, name: product.name, brand: product.brand, family: product.family,
      concentration: product.concentration, volumeMl: product.volumeMl, price: product.price,
      stock: product.stock, description: product.description, image: product.image,
      notes: { ...product.notes }, published: product.published });
    setEditing(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const saved = await saveProductFn({ data: form });
      toast.success(`${saved.name} salvo com sucesso.`);
      setForm({ ...empty });
      setEditing(false);
      await router.invalidate();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Erro ao salvar produto."); }
    finally { setBusy(false); }
  }

  async function signOut() {
    await signOutFn();
    await router.invalidate();
    await router.navigate({ to: "/entrar" });
  }

  return <main className="min-h-screen bg-background text-foreground">
    <header className="border-b border-border"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5"><div><p className="font-display text-xl">CAROL PERFUMES</p><p className="text-xs text-muted-foreground">Painel administrativo · {user.email}</p></div><div className="flex gap-2"><Button asChild variant="luxe" size="sm"><Link to="/">Ver loja</Link></Button><Button variant="ghost" size="sm" onClick={signOut}>Sair</Button></div></div></header>
    <div className="mx-auto max-w-6xl px-5 py-10"><p className="eyebrow">Gestão da loja</p><h1 className="font-display mt-2 text-4xl md:text-5xl">Produtos</h1><p className="mt-3 text-muted-foreground">Adicione, edite e controle quais perfumes aparecem na vitrine.</p>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_.9fr]">
        <section className="border border-border bg-card p-6 sm:p-8"><div className="mb-6 flex items-center justify-between gap-4"><h2 className="font-display text-2xl">{editing ? "Editar perfume" : "Novo perfume"}</h2>{editing && <Button variant="ghost" size="sm" onClick={() => { setForm({ ...empty }); setEditing(false); }}><Plus />Novo</Button>}</div>
          <form onSubmit={save} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2"><Field label="Nome"><Input required maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field><Field label="Marca"><Input required maxLength={100} value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></Field></div>
            <div className="grid gap-4 sm:grid-cols-2"><Field label="Família olfativa"><Input required maxLength={100} value={form.family} onChange={(e) => setForm({ ...form, family: e.target.value })} /></Field><Field label="Concentração"><Input required maxLength={40} value={form.concentration} onChange={(e) => setForm({ ...form, concentration: e.target.value })} /></Field></div>
            <div className="grid gap-4 sm:grid-cols-3"><Field label="Volume (ml)"><Input type="number" min="1" max="1000" required value={form.volumeMl} onChange={(e) => setForm({ ...form, volumeMl: Number(e.target.value) })} /></Field><Field label="Preço (R$)"><Input type="number" min="0" max="100000" step="0.01" required value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></Field><Field label="Estoque"><Input type="number" min="0" max="100000" required value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} /></Field></div>
            <Field label="Descrição"><Textarea maxLength={1000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
            <Field label="URL da foto"><Input type="url" required placeholder="https://..." value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} /><span className="text-xs text-muted-foreground">Use o endereço público de uma imagem do produto.</span></Field>
            <div className="grid gap-4 sm:grid-cols-3"><Field label="Notas de saída"><Input value={form.notes.top} onChange={(e) => setForm({ ...form, notes: { ...form.notes, top: e.target.value } })} /></Field><Field label="Notas de corpo"><Input value={form.notes.heart} onChange={(e) => setForm({ ...form, notes: { ...form.notes, heart: e.target.value } })} /></Field><Field label="Notas de fundo"><Input value={form.notes.base} onChange={(e) => setForm({ ...form, notes: { ...form.notes, base: e.target.value } })} /></Field></div>
            <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />Publicar na vitrine</label>
            <Button type="submit" variant="flame" disabled={busy} className="w-full"><Save />{busy ? "Salvando..." : "Salvar produto"}</Button>
          </form>
        </section>
        <section><h2 className="font-display mb-5 text-2xl">Catálogo ({products.length})</h2><div className="space-y-3">{products.length ? products.map((product) => <article key={product.id} className="flex items-center gap-4 border border-border bg-card p-3"><img src={product.image} alt="" className="h-20 w-16 object-cover"/><div className="min-w-0 flex-1"><h3 className="truncate font-medium">{product.name}</h3><p className="text-xs text-muted-foreground">{product.brand} · {formatBRL(product.price)}</p><p className="mt-1 text-xs text-luxe">{product.published ? "Publicado" : "Rascunho"} · {product.stock} em estoque</p></div><Button variant="luxe" size="sm" onClick={() => edit(product)}>Editar</Button></article>) : <p className="border border-dashed border-border px-5 py-12 text-center text-sm text-muted-foreground">Nenhum produto cadastrado.</p>}</div></section>
      </div>
    </div>
  </main>;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block space-y-2 text-sm"><span className="block font-medium">{label}</span>{children}</label>;
}
