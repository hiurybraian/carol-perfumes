import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Boxes,
  ImagePlus,
  LayoutDashboard,
  LogOut,
  PackagePlus,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatBRL } from "@/lib/products";
import {
  deleteProductFn,
  getAdminProductsFn,
  saveProductFn,
  type AdminProduct,
  type ProductInput,
} from "@/features/catalog-functions";
import { generateDescriptionFn } from "@/features/description-functions";
import { uploadProductImageFn } from "@/features/product-media-functions";
import { signOutFn } from "@/features/auth-functions";

export const Route = createFileRoute("/_authenticated/admin")({
  loader: () => getAdminProductsFn(),
  component: Admin,
});

type View = "overview" | "products" | "editor";
const empty: ProductInput = {
  name: "",
  brand: "Mary Kay",
  category: "Perfumes",
  sizeLabel: "",
  price: 0,
  stock: 0,
  description: "",
  image: "",
  published: false,
};

function Admin() {
  const products = Route.useLoaderData();
  const { user } = Route.useRouteContext();
  const router = useRouter();
  const [view, setView] = useState<View>("overview");
  const [form, setForm] = useState<ProductInput>({ ...empty });
  const [photo, setPhoto] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [generating, setGenerating] = useState(false);
  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  const published = products.filter((item) => item.published).length;
  const lowStock = products.filter((item) => item.stock > 0 && item.stock <= 5).length;

  function openView(next: View) {
    setView(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function newProduct() {
    setForm({ ...empty });
    setPhoto(null);
    setPreviewUrl("");
    openView("editor");
  }
  function edit(product: AdminProduct) {
    setForm({
      id: product.id,
      name: product.name,
      brand: product.brand,
      category: product.category,
      sizeLabel: product.sizeLabel,
      price: product.price,
      stock: product.stock,
      description: product.description,
      image: product.image,
      published: product.published,
    });
    setPhoto(null);
    setPreviewUrl("");
    openView("editor");
  }
  function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    if (!selected) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(selected.type)) {
      toast.error("Escolha uma foto JPG, PNG ou WebP.");
      event.target.value = "";
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      toast.error("A foto deve ter até 5 MB.");
      event.target.value = "";
      return;
    }
    setPhoto(selected);
    setPreviewUrl(URL.createObjectURL(selected));
    event.target.value = "";
  }
  async function generateDescription() {
    if (form.name.trim().length < 2 || !form.brand.trim() || form.category.trim().length < 2) {
      toast.error("Preencha nome, marca e categoria antes de gerar a descrição.");
      return;
    }
    setGenerating(true);
    try {
      const result = await generateDescriptionFn({
        data: {
          name: form.name,
          brand: form.brand,
          category: form.category,
          sizeLabel: form.sizeLabel,
          price: form.price,
          stock: form.stock,
        },
      });
      setForm((current) => ({ ...current, description: result.description }));
      toast.success("Descrição criada. Você pode editá-la antes de salvar.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível gerar a descrição.");
    } finally {
      setGenerating(false);
    }
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!photo && !form.image) {
      toast.error("Escolha uma foto do produto.");
      return;
    }
    setBusy(true);
    try {
      let image = form.image;
      if (photo) {
        const data = new FormData();
        data.append("image", photo);
        image = (await uploadProductImageFn({ data })).url;
        setForm((current) => ({ ...current, image }));
        setPhoto(null);
        setPreviewUrl("");
      }
      const saved = await saveProductFn({ data: { ...form, image } });
      toast.success(`${saved.name} salvo com sucesso.`);
      setForm({ ...empty });
      await router.invalidate();
      openView("products");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao salvar produto.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(product: AdminProduct) {
    if (!window.confirm(`Excluir ${product.name} do catálogo?`)) return;
    try {
      await deleteProductFn({ data: product.id });
      if (form.id === product.id) setForm({ ...empty });
      toast.success("Produto excluído.");
      await router.invalidate();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao excluir produto.");
    }
  }
  async function signOut() {
    await signOutFn();
    await router.invalidate();
    await router.navigate({ to: "/entrar" });
  }

  return (
    <main className="min-h-screen bg-secondary/40 text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 lg:px-9">
          <div>
            <p className="brand-script text-3xl">Carolaine Viana</p>
            <p className="mt-2 text-xs text-muted-foreground">
              Painel administrativo · {user.email}
            </p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="luxe" size="sm">
              <Link to="/">
                Ver vitrine <ArrowUpRight />
              </Link>
            </Button>
            <Button variant="ghost" size="sm" onClick={signOut}>
              <LogOut /> Sair
            </Button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-8 lg:px-9 lg:py-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow">Painel da Carolaine</p>
            <h1 className="font-display mt-2 text-4xl md:text-5xl">Sua loja, do seu jeito.</h1>
            <p className="mt-3 text-sm text-muted-foreground">
              Organize o catálogo e escolha o que aparece na vitrine.
            </p>
          </div>
          <Button variant="flame" onClick={newProduct}>
            <Plus /> Novo produto
          </Button>
        </div>
        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <div className="min-w-0">
            {view === "overview" && (
              <div className="space-y-7">
                <div className="grid gap-4 sm:grid-cols-3">
                  <SummaryCard
                    label="Produtos cadastrados"
                    value={products.length}
                    detail="no catálogo"
                    icon={<Boxes className="size-5" />}
                  />
                  <SummaryCard
                    label="Na vitrine"
                    value={published}
                    detail="visíveis para clientes"
                    icon={<LayoutDashboard className="size-5" />}
                  />
                  <SummaryCard
                    label="Estoque baixo"
                    value={lowStock}
                    detail="até 5 unidades"
                    icon={<PackagePlus className="size-5" />}
                  />
                </div>
                <section className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
                  <p className="eyebrow">Sua vitrine</p>
                  <h2 className="font-display mt-2 text-3xl">Tudo pronto para encantar.</h2>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                    Cadastre fotos reais, detalhes e preços. Você decide quais produtos ficam
                    visíveis para as clientes.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Button variant="flame" onClick={newProduct}>
                      <PackagePlus /> Cadastrar produto
                    </Button>
                    <Button variant="luxe" onClick={() => openView("products")}>
                      Gerenciar catálogo
                    </Button>
                  </div>
                </section>
                <ProductList
                  products={products.slice(0, 3)}
                  onEdit={edit}
                  onRemove={remove}
                  title="Produtos recentes"
                  onShowAll={() => openView("products")}
                />
              </div>
            )}
            {view === "products" && (
              <ProductList
                products={products}
                onEdit={edit}
                onRemove={remove}
                title="Produtos cadastrados"
              />
            )}
            {view === "editor" && (
              <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
                <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="eyebrow">Cadastro de produto</p>
                    <h2 className="font-display mt-2 text-3xl">
                      {form.id ? "Editar produto" : "Novo produto"}
                    </h2>
                  </div>
                  {form.id && (
                    <Button variant="luxe" size="sm" onClick={newProduct}>
                      <Plus /> Cadastrar outro
                    </Button>
                  )}
                </div>
                <form onSubmit={save} className="space-y-7">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Nome">
                      <Input
                        required
                        maxLength={120}
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                      />
                    </Field>
                    <Field label="Marca">
                      <Input
                        required
                        maxLength={100}
                        value={form.brand}
                        onChange={(e) => setForm({ ...form, brand: e.target.value })}
                      />
                    </Field>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Categoria">
                      <Input
                        required
                        maxLength={100}
                        placeholder="Ex.: Perfumes"
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                      />
                    </Field>
                    <Field label="Apresentação">
                      <Input
                        maxLength={80}
                        placeholder="Ex.: 50 ml, kit com 3 peças"
                        value={form.sizeLabel}
                        onChange={(e) => setForm({ ...form, sizeLabel: e.target.value })}
                      />
                    </Field>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Preço (R$)">
                      <Input
                        type="number"
                        min="0"
                        max="100000"
                        step="0.01"
                        required
                        value={form.price}
                        onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                      />
                    </Field>
                    <Field label="Estoque">
                      <Input
                        type="number"
                        min="0"
                        max="100000"
                        required
                        value={form.stock}
                        onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                      />
                    </Field>
                  </div>
                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <label htmlFor="description" className="text-sm font-medium">
                        Descrição
                      </label>
                      <Button
                        type="button"
                        variant="luxe"
                        size="sm"
                        disabled={generating || busy}
                        onClick={generateDescription}
                      >
                        <Sparkles className="size-4" />{" "}
                        {generating
                          ? "Criando descrição..."
                          : form.description
                            ? "Gerar novamente com IA"
                            : "Gerar com IA"}
                      </Button>
                    </div>
                    <Textarea
                      id="description"
                      required
                      maxLength={1000}
                      rows={5}
                      placeholder="Escreva sua descrição ou use a IA depois de preencher os campos acima."
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                    />
                    <p className="mt-2 text-xs text-muted-foreground">
                      A sugestão da IA é editável e só é gerada quando você clicar no botão.
                    </p>
                  </div>
                  <div>
                    <p className="mb-3 text-sm font-medium">Foto do produto</p>
                    <div className="flex flex-col gap-5 rounded-xl border border-dashed border-primary/35 bg-secondary/35 p-4 sm:flex-row sm:items-center">
                      <div className="flex h-36 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg bg-card sm:w-32">
                        {previewUrl || form.image ? (
                          <img
                            src={previewUrl || form.image}
                            alt="Prévia do produto"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <ImagePlus className="size-8 text-primary/55" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">
                          {photo
                            ? photo.name
                            : form.image
                              ? "Foto atual do produto"
                              : "Escolha uma imagem para a vitrine"}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          JPG, PNG ou WebP · até 5 MB
                        </p>
                        <input
                          id="product-image"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="sr-only"
                          onChange={choosePhoto}
                        />
                        <label
                          htmlFor="product-image"
                          className="mt-4 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-primary/30 bg-card px-4 py-2 text-sm font-semibold text-primary hover:bg-secondary"
                        >
                          <ImagePlus className="size-4" />{" "}
                          {form.image || photo ? "Trocar foto" : "Enviar foto"}
                        </label>
                      </div>
                    </div>
                  </div>
                  <label className="flex items-center gap-3 rounded-xl border border-border bg-secondary/40 p-4 text-sm">
                    <input
                      type="checkbox"
                      checked={form.published}
                      onChange={(e) => setForm({ ...form, published: e.target.checked })}
                    />{" "}
                    Mostrar na vitrine pública
                  </label>
                  <div className="flex flex-wrap gap-3">
                    <Button type="submit" variant="flame" disabled={busy || generating}>
                      <Save />
                      {busy ? "Salvando produto..." : "Salvar produto"}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={busy}
                      onClick={() => openView("products")}
                    >
                      Cancelar
                    </Button>
                  </div>
                </form>
              </section>
            )}
          </div>
          <aside
            className="order-first rounded-2xl border border-border bg-card p-4 shadow-sm lg:order-last lg:sticky lg:top-6"
            aria-label="Seções do painel"
          >
            <p className="px-3 pb-3 text-xs font-bold uppercase tracking-[.2em] text-muted-foreground">
              Menu do painel
            </p>
            <nav className="flex gap-2 overflow-x-auto lg:flex-col">
              <SideButton
                selected={view === "overview"}
                onClick={() => openView("overview")}
                icon={<LayoutDashboard className="size-4" />}
              >
                Visão geral
              </SideButton>
              <SideButton
                selected={view === "products"}
                onClick={() => openView("products")}
                icon={<Boxes className="size-4" />}
              >
                Produtos
              </SideButton>
              <SideButton
                selected={view === "editor"}
                onClick={newProduct}
                icon={<PackagePlus className="size-4" />}
              >
                Cadastrar produto
              </SideButton>
            </nav>
            <div className="mt-5 hidden border-t border-border px-3 pt-5 text-xs leading-relaxed text-muted-foreground lg:block">
              Seu catálogo é atualizado assim que você salva um produto.
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-2 text-sm">
      <span className="block font-medium">{label}</span>
      {children}
    </label>
  );
}
function SummaryCard({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: number;
  detail: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between text-primary">
        <span className="text-xs font-semibold uppercase tracking-[.13em]">{label}</span>
        {icon}
      </div>
      <strong className="font-display mt-5 block text-4xl">{value}</strong>
      <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
    </div>
  );
}
function SideButton({
  selected,
  onClick,
  icon,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-current={selected ? "page" : undefined}
      onClick={onClick}
      className={`flex min-h-11 shrink-0 items-center gap-3 rounded-lg px-3 text-left text-sm font-semibold transition-colors lg:w-full ${selected ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}
    >
      {icon}
      {children}
    </button>
  );
}
function ProductList({
  products,
  onEdit,
  onRemove,
  title,
  onShowAll,
}: {
  products: AdminProduct[];
  onEdit: (product: AdminProduct) => void;
  onRemove: (product: AdminProduct) => void;
  title: string;
  onShowAll?: () => void;
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="eyebrow">Catálogo</p>
          <h2 className="font-display mt-1 text-2xl">{title}</h2>
        </div>
        {onShowAll && (
          <Button variant="luxe" size="sm" onClick={onShowAll}>
            Ver todos <ArrowUpRight />
          </Button>
        )}
      </div>
      <div className="space-y-3">
        {products.length ? (
          products.map((product) => (
            <article
              key={product.id}
              className="flex flex-wrap items-center gap-4 rounded-xl border border-border p-3"
            >
              <img
                src={product.image}
                alt=""
                className="h-20 w-16 rounded-md bg-secondary object-cover"
              />
              <div className="min-w-40 flex-1">
                <h3 className="font-semibold">{product.name}</h3>
                <p className="text-xs text-muted-foreground">
                  {product.brand} · {product.category} · {formatBRL(product.price)}
                </p>
                <p className="mt-1 text-xs text-primary">
                  {product.published ? "Na vitrine" : "Rascunho"} · {product.stock} em estoque
                </p>
              </div>
              <div className="flex gap-1">
                <Button variant="luxe" size="sm" onClick={() => onEdit(product)}>
                  <Pencil className="size-4" /> Editar
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onRemove(product)}
                  aria-label={`Excluir ${product.name}`}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </article>
          ))
        ) : (
          <p className="rounded-xl border border-dashed border-border bg-secondary/25 px-5 py-12 text-center text-sm text-muted-foreground">
            Nenhum produto cadastrado ainda.
          </p>
        )}
      </div>
    </section>
  );
}
