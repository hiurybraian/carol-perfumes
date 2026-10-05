import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";

import heroImage from "@/assets/aurum-hero.jpg";
import ingredientsImage from "@/assets/ingredients.jpg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { perfumes, type OlfactoryFamily, type Perfume } from "@/lib/perfumes";
import { useCart } from "./cart-context";
import { CartSheet } from "./cart-sheet";
import { PerfumeCard } from "./perfume-card";

const families: OlfactoryFamily[] = ["Todos", "Amadeirado", "Cítrico", "Floral"];

export function Storefront() {
  const [family, setFamily] = useState<OlfactoryFamily>("Todos");
  const [query, setQuery] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const { addItem } = useCart();
  const visiblePerfumes = useMemo(() => perfumes.filter((perfume) => {
    const matchesFamily = family === "Todos" || perfume.family === family;
    const term = query.trim().toLocaleLowerCase("pt-BR");
    const matchesQuery = !term || `${perfume.name} ${perfume.brand} ${perfume.family} ${perfume.description}`.toLocaleLowerCase("pt-BR").includes(term);
    return matchesFamily && matchesQuery;
  }), [family, query]);

  function handleAdd(perfume: Perfume) { addItem(perfume); toast.success(`${perfume.name} foi adicionado à sacola.`); }

  return <main className="min-h-screen bg-background text-foreground">
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5">
        <a href="#top" className="font-display text-2xl uppercase">AURUM<span className="text-primary">.</span></a>
        <nav aria-label="Principal" className="hidden items-center gap-7 text-sm text-muted-foreground md:flex"><a href="#colecao" className="text-foreground">Vitrine</a><a href="#colecao">Coleção</a><a href="#notas">Notas</a></nav>
        <div className="flex items-center gap-2"><Button variant="luxe" size="sm" onClick={() => toast.info("O painel será liberado quando o Lovable Cloud estiver disponível.")}>Admin</Button><CartSheet open={cartOpen} onOpenChange={setCartOpen} /></div>
      </div>
    </header>
    <section id="top" className="border-b border-border/60">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-14 md:grid-cols-[1.1fr_0.9fr]">
        <div><p className="eyebrow mb-5">Edição 07 · Eau de Parfum</p><h1 className="font-display text-[clamp(3.3rem,10vw,7.5rem)] uppercase leading-[0.82]">Aromas<br/><span className="text-luxe">que não</span><br/>se apagam</h1><p className="mt-6 max-w-sm text-[15px] leading-relaxed text-muted-foreground">Composição olfativa de alta concentração, maturada em carvalho e engarrafada à mão em São Paulo.</p><div className="mt-8 flex flex-wrap gap-4"><Button variant="flame" size="lg" onClick={() => document.querySelector("#colecao")?.scrollIntoView({ behavior: "smooth" })}>Comprar agora</Button><Button variant="luxe" size="lg" onClick={() => document.querySelector("#colecao")?.scrollIntoView({ behavior: "smooth" })}>Ver coleção</Button></div><div className="mt-10 flex gap-8"><Metric value="07" label="fragrâncias"/><Metric value="96%" label="essência natural"/><Metric value="24h" label="projeção"/></div></div>
        <div className="relative mx-auto w-full max-w-md"><div className="absolute -inset-5 rotate-6 rounded-3xl border border-luxe/20"/><img src={heroImage} alt="Frasco âmbar AURUM sobre seda negra" width={912} height={1104} fetchPriority="high" className="relative aspect-[4/5] w-full rounded-3xl object-cover"/><div className="absolute -bottom-4 -left-3 -rotate-3 bg-primary px-4 py-3 font-display text-lg uppercase text-primary-foreground">R$ 489</div></div>
      </div>
    </section>
    <section aria-label="Filtros" className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 border-b border-border/60 px-5 py-8"><span className="mr-2 text-xs uppercase text-muted-foreground">Filtrar</span>{families.map((item) => <Button key={item} variant={family === item ? "pill" : "luxe"} size="sm" onClick={() => setFamily(item)} aria-pressed={family === item}>{item}</Button>)}<div className="relative ml-auto w-full sm:w-auto"><Search className="absolute left-3 top-2.5 size-4 text-muted-foreground"/><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar fragrância…" aria-label="Buscar fragrância" className="min-w-56 pl-9"/></div></section>
    <section id="colecao" className="mx-auto max-w-6xl px-5 py-14"><div className="mb-8 flex items-end justify-between"><h2 className="font-display text-3xl uppercase">Em destaque</h2><span className="text-sm font-bold uppercase text-primary">{visiblePerfumes.length} fragrâncias</span></div>{visiblePerfumes.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{visiblePerfumes.map((perfume) => <PerfumeCard key={perfume.id} perfume={perfume} onAdd={handleAdd}/>)}</div> : <div className="border border-dashed border-border py-20 text-center text-muted-foreground">Nenhuma fragrância encontrada.</div>}</section>
    <section id="notas" className="border-t border-border/60 bg-card"><div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 md:grid-cols-[1fr_1.3fr]"><img src={ingredientsImage} alt="Baunilha, madeira, flor de laranjeira e vetiver" width={1008} height={704} loading="lazy" className="aspect-[10/7] w-full rounded-2xl object-cover"/><div><p className="eyebrow">Fumaça Negra · 50 ml</p><h2 className="mt-3 font-display text-5xl uppercase">Pirâmide<br/>olfativa</h2><div className="mt-6 space-y-4">{Object.entries({ Saída: perfumes[0]?.notes.top ?? "", Corpo: perfumes[0]?.notes.heart ?? "", Fundo: perfumes[0]?.notes.base ?? "" }).map(([label, value]) => <div key={label} className="grid grid-cols-[5rem_1fr] gap-4 border-b border-border pb-4 last:border-0"><span className="font-display text-xl uppercase text-luxe">{label}</span><span className="text-muted-foreground">{value}</span></div>)}</div><Button variant="flame" size="lg" className="mt-8" onClick={() => perfumes[0] && handleAdd(perfumes[0])}>Adicionar à sacola</Button></div></div></section>
    <footer className="border-t border-border/60"><div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-10 md:flex-row"><span className="font-display text-xl uppercase">AURUM<span className="text-primary">.</span></span><p className="text-center text-xs uppercase text-muted-foreground">Perfumaria autoral · São Paulo, Brasil</p><p className="text-xs uppercase text-muted-foreground">© 2026 AURUM</p></div></footer>
  </main>;
}

function Metric({ value, label }: { value: string; label: string }) { return <div><div className="font-display text-3xl">{value}</div><div className={cn("text-xs uppercase text-muted-foreground")}>{label}</div></div>; }