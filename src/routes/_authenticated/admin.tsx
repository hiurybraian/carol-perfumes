import { useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { ArrowUpRight, LogOut, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatBRL } from "@/lib/products";
import { deleteProductFn, getAdminProductsFn, saveProductFn, type AdminProduct, type ProductInput } from "@/features/catalog-functions";
import { signOutFn } from "@/features/auth-functions";

export const Route = createFileRoute("/_authenticated/admin")({
  loader: () => getAdminProductsFn(),
  component: Admin,
});

const empty: ProductInput = {
  name: "", brand: "Mary Kay", category: "Perfumes", sizeLabel: "",
  price: 0, stock: 0, description: "", image: "", published: false,
};

function Admin() {
  const products = Route.useLoaderData();
  const { user } = Route.useRouteContext();
  const router = useRouter();
  const [form, setForm] = useState<ProductInput>({ ...empty });
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);

  function edit(product: AdminProduct) {
    setForm({ id: product.id, name: product.name, brand: product.brand,
      category: product.category, sizeLabel: product.sizeLabel, price: product.price,
      stock: product.stock, description: product.description, image: product.image,
      published: product.published });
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

  async function remove(product: AdminProduct) {
    if (!window.confirm(`Excluir ${product.name} do catálogo?`)) return;
    try {
      await deleteProductFn({ data: product.id });
      if (form.id === product.id) { setForm({ ...empty }); setEditing(false); }
      toast.success("Produto excluído.");
      await router.invalidate();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Erro ao excluir produto."); }
  }

  async function signOut() {
    await signOutFn();
    await router.invalidate();
    await router.navigate({ to: "/entrar" });
  }

  return <main className="min-h-screen bg-background text-foreground">
    <header className="border-b border-border bg-card"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 lg:px-9"><div><p className="brand-script text-3xl">Carolaine Viana</p><p className="mt-2 text-xs text-muted-foreground">Administração · {user.email}</p></div><div className="flex gap-2"><Button asChild variant="luxe" size="sm"><Link to="/">Ver vitrine <ArrowUpRight /></Link></Button><Button variant="ghost" size="sm" onClick={signOut}><LogOut /> Sair</Button></div></div></header>
    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-9"><p className="eyebrow">Painel da Carolaine</p><h1 className="font-display mt-2 text-4xl md:text-5xl">Seu catálogo Mary Kay</h1><p className="mt-3 text-muted-foreground">Cadastre, edite ou remova perfumes e outros produtos exibidos na vitrine.</p>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1.05fr_.95fr]">
        <section className="h-fit border border-border bg-card p-6 sm:p-8"><div className="mb-6 flex items-center justify-between gap-4"><h2 className="font-display text-2xl">{editing ? "Editar produto" : "Novo produto"}</h2>{editing && <Button variant="ghost" size="sm" onClick={() => { setForm({ ...empty }); setEditing(false); }}><Plus /> Novo</Button>}</div>
          <form onSubmit={save} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2"><Field label="Nome"><Input required maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field><Field label="Marca"><Input required maxLength={100} value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></Field></div>
            <div className="grid gap-4 sm:grid-cols-2"><Field label="Categoria"><Input required maxLength={100} placeholder="Ex.: Maquiagem" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></Field><Field label="Apresentação"><Input maxLength={80} placeholder="Ex.: 50 ml, kit com 3 peças" value={form.sizeLabel} onChange={(e) => setForm({ ...form, sizeLabel: e.target.value })} /></Field></div>
            <div className="grid gap-4 sm:grid-cols-2"><Field label="Preço (R$)"><Input type="number" min="0" max="100000" step="0.01" required value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></Field><Field label="Estoque"><Input type="number" min="0" max="100000" required value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} /></Field></div>
            <Field label="Descrição"><Textarea required maxLength={1000} rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
            <Field label="URL da foto"><Input type="url" required placeholder="https://..." value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} /><span className="text-xs text-muted-foreground">Use o endereço público da foto real do produto.</span></Field>
            <label className="flex items-center gap-3 rounded-md border border-border bg-secondary/40 p-4 text-sm"><input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} /> Mostrar na vitrine pública</label>
            <Button type="submit" variant="flame" disabled={busy} className="w-full"><Save />{busy ? "Salvando..." : "Salvar produto"}</Button>
          </form>
        </section>
        <section><div className="mb-5 flex items-end justify-between gap-3"><h2 className="font-display text-2xl">Produtos cadastrados</h2><span className="text-sm text-muted-foreground">{products.length} no total</span></div><div className="space-y-3">{products.length ? products.map((product) => <article key={product.id} className="flex items-center gap-4 border border-border bg-card p-3"><img src={product.image} alt="" className="h-20 w-16 bg-secondary object-cover"/><div className="min-w-0 flex-1"><h3 className="truncate font-semibold">{product.name}</h3><p className="text-xs text-muted-foreground">{product.brand} · {product.category} · {formatBRL(product.price)}</p><p className="mt-1 text-xs text-primary">{product.published ? "Na vitrine" : "Rascunho"} · {product.stock} em estoque</p></div><div className="flex flex-col gap-1"><Button variant="luxe" size="sm" onClick={() => edit(product)}>Editar</Button><Button variant="ghost" size="sm" onClick={() => remove(product)} aria-label={`Excluir ${product.name}`}><Trash2 /> Excluir</Button></div></article>) : <p className="border border-dashed border-border bg-card px-5 py-12 text-center text-sm text-muted-foreground">Nenhum produto cadastrado ainda.</p>}</div></section>
      </div>
    </div>
  </main>;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block space-y-2 text-sm"><span className="block font-medium">{label}</span>{children}</label>;
}
