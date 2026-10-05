import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDown, Search } from "lucide-react";
import { toast } from "sonner";
import heroImage from "@/assets/aurum-hero.jpg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Perfume } from "@/lib/perfumes";
import { CartSheet } from "./cart-sheet";
import { useCart } from "./cart-context";
import { PerfumeCard } from "./perfume-card";

export function Storefront({ products, demo, whatsapp }: { products: Perfume[]; demo: boolean; whatsapp: string }) {
  const [family, setFamily] = useState("Todos");
  const [query, setQuery] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const { addItem } = useCart();
  const canOrder = !demo && Boolean(whatsapp);
  const families = useMemo(() => ["Todos", ...new Set(products.map((product) => product.family))], [products]);
  const visible = useMemo(() => products.filter((product) => {
    const term = query.trim().toLocaleLowerCase("pt-BR");
    return (family === "Todos" || product.family === family)
      && (!term || `${product.name} ${product.brand} ${product.family} ${product.description}`.toLocaleLowerCase("pt-BR").includes(term));
  }), [family, products, query]);

  function add(product: Perfume) {
    if (!canOrder) return;
    addItem(product);
    toast.success(`${product.name} foi adicionado à sacola.`);
  }

  return <main className="min-h-screen bg-background text-foreground">
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-4 px-5">
        <a href="#inicio" className="font-display text-2xl tracking-[.08em]">CAROL <span className="text-luxe">PERFUMES</span></a>
        <nav aria-label="Principal" className="hidden gap-8 text-xs uppercase tracking-[.2em] text-muted-foreground md:flex"><a href="#colecao" className="hover:text-foreground">Coleção</a><a href="#sobre" className="hover:text-foreground">Sobre a loja</a></nav>
        {canOrder ? <CartSheet open={cartOpen} onOpenChange={setCartOpen} whatsapp={whatsapp} /> : <Link to="/entrar" className="text-xs uppercase tracking-widest text-muted-foreground">Área da Carol</Link>}
      </div>
    </header>
    {demo && <div className="bg-luxe px-5 py-3 text-center text-sm text-background">Prévia com produtos ilustrativos. Configure o catálogo para começar a receber pedidos.</div>}
    {!demo && !whatsapp && <div className="bg-luxe px-5 py-3 text-center text-sm text-background">Os pedidos pelo WhatsApp estarão disponíveis em breve.</div>}
    <section id="inicio" className="border-b border-border">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-14 md:grid-cols-2 md:py-20">
        <div><p className="eyebrow mb-5">Perfumaria escolhida com carinho</p><h1 className="font-display max-w-xl text-[clamp(3.8rem,8vw,7rem)] leading-[.93]">Seu próximo aroma favorito está aqui.</h1><p className="mt-7 max-w-md text-base leading-relaxed text-muted-foreground">Explore a coleção da Carol, conheça cada fragrância e peça diretamente pelo WhatsApp.</p><a href="#colecao" className="mt-9 inline-flex items-center gap-3 border-b border-luxe pb-2 text-sm uppercase tracking-[.18em] text-luxe">Explorar perfumes <ArrowDown className="size-4" /></a></div>
        <div className="relative mx-auto w-full max-w-md"><div className="absolute -inset-4 translate-x-3 translate-y-3 border border-luxe/40"/><img src={heroImage} alt="Frasco de perfume em composição elegante" width={912} height={1104} fetchPriority="high" className="relative aspect-[4/5] w-full object-cover" /></div>
      </div>
    </section>
    <section id="colecao" className="mx-auto max-w-6xl px-5 py-16 md:py-20">
      <div className="mb-9 flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow">Encontre a sua essência</p><h2 className="font-display mt-2 text-4xl md:text-5xl">Nossa coleção</h2></div><span className="text-sm text-muted-foreground">{visible.length} fragrância{visible.length === 1 ? "" : "s"}</span></div>
      <div className="mb-8 flex flex-wrap gap-3">{families.map((item) => <Button key={item} variant={family === item ? "pill" : "luxe"} size="sm" aria-pressed={family === item} onClick={() => setFamily(item)}>{item}</Button>)}<div className="relative w-full sm:ml-auto sm:w-64"><Search className="absolute left-3 top-2.5 size-4 text-muted-foreground"/><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar perfume..." aria-label="Buscar perfume" className="pl-9"/></div></div>
      {visible.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{visible.map((product) => <PerfumeCard key={product.id} perfume={product} onAdd={add} canOrder={canOrder} />)}</div> : <div className="border border-dashed border-border px-5 py-20 text-center text-muted-foreground">{products.length ? "Nenhum perfume encontrado para esta busca." : "A coleção está sendo preparada. Volte em breve."}</div>}
    </section>
    <section id="sobre" className="border-t border-border bg-card"><div className="mx-auto grid max-w-6xl gap-8 px-5 py-16 md:grid-cols-[.7fr_1.3fr] md:py-20"><p className="eyebrow">Da Carol para você</p><div><h2 className="font-display text-4xl md:text-5xl">Perfumes para momentos que ficam.</h2><p className="mt-5 max-w-2xl leading-relaxed text-muted-foreground">Escolha com calma, veja os detalhes de cada perfume e converse com a Carol para confirmar disponibilidade e entrega.</p></div></div></section>
    <footer className="border-t border-border"><div className="mx-auto flex max-w-6xl flex-col justify-between gap-5 px-5 py-10 text-xs text-muted-foreground md:flex-row"><span className="font-display text-lg text-foreground">CAROL PERFUMES</span><span>Pedidos e atendimento pelo WhatsApp</span><Link to="/entrar" className="hover:text-foreground">Área da Carol</Link></div></footer>
  </main>;
}
