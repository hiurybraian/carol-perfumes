import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Gift,
  Heart,
  Instagram,
  LayoutDashboard,
  MessageCircle,
  Search,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, whatsappUrl } from "@/lib/contact";
import type { Product } from "@/lib/products";
import { ProductCard } from "./product-card";

const HELLO = "Olá, Carolaine! Vim pelo seu site e gostaria de conhecer os produtos Mary Kay.";

export function Storefront({
  products,
  demo,
  unavailable,
  whatsapp,
  isAdmin,
}: {
  products: Product[];
  demo: boolean;
  unavailable: boolean;
  whatsapp: string;
  isAdmin: boolean;
}) {
  const [category, setCategory] = useState("Todos");
  const [query, setQuery] = useState("");
  const categories = useMemo(
    () => ["Todos", ...new Set(products.map((product) => product.category))],
    [products],
  );
  const visible = useMemo(
    () =>
      products.filter((product) => {
        const term = query.trim().toLocaleLowerCase("pt-BR");
        return (
          (category === "Todos" || product.category === category) &&
          (!term ||
            `${product.name} ${product.brand} ${product.category} ${product.description}`
              .toLocaleLowerCase("pt-BR")
              .includes(term))
        );
      }),
    [category, products, query],
  );

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="top-ribbon">CONSULTORIA DE BELEZA · MARY KAY · ATENDIMENTO PERSONALIZADO</div>
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-4 px-5 lg:px-9">
          <a
            href="#inicio"
            className="brand-script leading-none"
            aria-label="Carolaine Viana, início"
          >
            Carolaine <span>Viana</span>
            <small>consultora de beleza</small>
          </a>
          <nav
            aria-label="Principal"
            className="hidden items-center gap-9 text-xs font-bold uppercase tracking-[.16em] md:flex"
          >
            <a href="#sobre" className="nav-link">
              Sobre mim
            </a>
            <a href="#colecao" className="nav-link">
              Produtos
            </a>
            <a href="#contato" className="nav-link">
              Contato
            </a>
          </nav>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <Link to="/admin" className="admin-header-link">
                <LayoutDashboard className="size-4" />
                <span>Painel da Carol</span>
              </Link>
            )}
            <a
              href={whatsappUrl(HELLO, whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="header-contact"
              aria-label="Falar com Carolaine pelo WhatsApp"
            >
              <MessageCircle className="size-4" />
              <span className="hidden sm:inline">Fale comigo</span>
            </a>
          </div>
        </div>
      </header>

      <section id="inicio" className="hero-blush overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 pb-12 pt-12 md:grid-cols-[1fr_.93fr] md:gap-12 md:pb-20 md:pt-16 lg:px-9">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-10 bg-primary" />
              <span className="eyebrow">A beleza começa em você</span>
            </div>
            <h1 className="font-display text-[clamp(3.8rem,8vw,7.5rem)] leading-[.88] tracking-[-.045em]">
              Seu brilho.
              <br />
              Sua beleza.
              <br />
              <em className="text-primary">Seu poder.</em>
            </h1>
            <p className="mt-8 max-w-lg text-[1.05rem] leading-relaxed text-muted-foreground">
              Descubra cuidados e produtos Mary Kay escolhidos para realçar o que há de mais bonito
              em você. Conte comigo para encontrar seus favoritos.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a
                className="cta-primary"
                href={whatsappUrl(HELLO, whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="size-5" /> Falar no WhatsApp{" "}
                <ArrowUpRight className="size-4" />
              </a>
              <a className="cta-outline" href="#colecao">
                Conhecer a seleção <ArrowRight className="size-4" />
              </a>
            </div>
            <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-primary/20 pt-5 text-xs font-semibold uppercase tracking-[.13em] text-muted-foreground">
              <span className="flex items-center gap-2">
                <Heart className="size-4 text-primary" /> Beleza com carinho
              </span>
              <span className="hidden h-1 w-1 rounded-full bg-primary/50 sm:block" />
              <span>Atendimento personalizado</span>
            </div>
          </div>
          <div className="hero-visual relative mx-auto w-full max-w-[550px]">
            <div className="hero-halo" />
            <div className="portrait-window">
              <img
                src="/assets/carolaine-viana-criativo.jpg"
                alt="Carolaine Viana, consultora de beleza Mary Kay"
                width={1080}
                height={1623}
                fetchPriority="high"
              />
            </div>
            <div className="hero-brand-card">
              <span className="text-[.65rem] font-bold uppercase tracking-[.2em] text-muted-foreground">
                Consultora independente
              </span>
              <img src="/assets/mary-kay-logo.png" alt="Mary Kay" width={1024} height={683} />
            </div>
            <span className="hero-sparkle" aria-hidden="true">
              ✳
            </span>
          </div>
        </div>
      </section>

      <section id="sobre" className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-[.7fr_1.3fr] md:gap-16 md:py-24 lg:px-9">
          <div>
            <p className="eyebrow">Prazer, Carolaine</p>
            <div className="mt-5 h-px w-16 bg-primary" />
          </div>
          <div>
            <h2 className="font-display max-w-3xl text-[clamp(2.8rem,5vw,5rem)] leading-[1.02] tracking-[-.035em]">
              Beleza que <em className="text-primary">transforma</em> todos os dias.
            </h2>
            <p className="mt-7 max-w-2xl text-base leading-relaxed text-muted-foreground">
              Acredito que cuidar de si é um gesto de carinho. Como consultora Mary Kay, ajudo você
              a escolher produtos para sua rotina, seu estilo e os momentos que merecem ser
              celebrados.
            </p>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex items-center gap-2 border-b border-primary pb-2 text-sm font-semibold text-primary"
            >
              <Instagram className="size-4" /> Acompanhe no Instagram{" "}
              <ArrowUpRight className="size-4" />
            </a>
          </div>
        </div>
      </section>

      <section
        className="mx-auto max-w-7xl px-5 py-18 md:py-24 lg:px-9"
        aria-label="Como posso ajudar"
      >
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Encontre o que combina com você</p>
            <h2 className="font-display mt-3 text-4xl tracking-tight md:text-5xl">
              Um cuidado para cada momento.
            </h2>
          </div>
          <span className="text-sm text-muted-foreground">
            Seleção Mary Kay com orientação pessoal
          </span>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              icon: <Sparkles />,
              title: "Cuidados com a pele",
              copy: "Uma rotina para se sentir bem na própria pele.",
              message: "Olá, Carolaine! Quero uma indicação de cuidados com a pele Mary Kay.",
            },
            {
              icon: <Heart />,
              title: "Maquiagem",
              copy: "Cores e texturas para expressar a sua beleza.",
              message: "Olá, Carolaine! Quero conhecer as opções de maquiagem Mary Kay.",
            },
            {
              icon: <Gift />,
              title: "Presentes especiais",
              copy: "Escolhas cheias de carinho para surpreender.",
              message: "Olá, Carolaine! Quero ajuda para escolher um presente Mary Kay.",
            },
          ].map((item, index) => (
            <a
              key={item.title}
              href={whatsappUrl(item.message, whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className={`care-card care-card-${index + 1}`}
            >
              <span className="care-icon">{item.icon}</span>
              <span className="mt-14 block font-display text-3xl">{item.title}</span>
              <span className="mt-3 block max-w-xs text-sm leading-relaxed text-muted-foreground">
                {item.copy}
              </span>
              <span className="mt-7 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.13em] text-primary">
                Peça uma indicação <ArrowUpRight className="size-4" />
              </span>
            </a>
          ))}
        </div>
      </section>

      <section id="colecao" className="border-y border-border bg-secondary/60">
        <div className="mx-auto max-w-7xl px-5 py-16 md:py-24 lg:px-9">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="eyebrow">Escolhas para você</p>
              <h2 className="font-display mt-3 text-4xl tracking-tight md:text-5xl">
                Produtos em destaque
              </h2>
            </div>
            {products.length > 0 && (
              <span className="text-sm text-muted-foreground">
                {visible.length} produto{visible.length === 1 ? "" : "s"}
              </span>
            )}
          </div>
          {products.length > 0 ? (
            <>
              <div className="mb-8 flex flex-wrap items-center gap-2">
                {categories.map((item) => (
                  <Button
                    key={item}
                    variant={category === item ? "pill" : "luxe"}
                    size="sm"
                    aria-pressed={category === item}
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </Button>
                ))}
                <div className="relative w-full sm:ml-auto sm:w-64">
                  <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Buscar produto..."
                    aria-label="Buscar produto"
                    className="pl-9"
                  />
                </div>
              </div>
              {visible.length ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {visible.map((product) => (
                    <ProductCard key={product.id} product={product} whatsapp={whatsapp} />
                  ))}
                </div>
              ) : (
                <p className="border border-dashed border-border bg-card px-5 py-16 text-center text-muted-foreground">
                  Nenhum produto encontrado para esta busca.
                </p>
              )}
            </>
          ) : (
            <div className="empty-collection grid items-center gap-8 border border-primary/15 bg-card p-7 md:grid-cols-[1fr_auto] md:p-12">
              <div>
                <span className="eyebrow">
                  {unavailable ? "Voltamos em breve" : "Em breve por aqui"}
                </span>
                <h3 className="font-display mt-3 text-3xl md:text-4xl">
                  {unavailable
                    ? "O catálogo está temporariamente indisponível."
                    : "A seleção está sendo preparada com carinho."}
                </h3>
                <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
                  {unavailable
                    ? "Você ainda pode falar comigo no WhatsApp para conhecer os produtos e receber uma indicação personalizada."
                    : demo
                      ? "Enquanto o catálogo online é organizado, fale diretamente comigo para conhecer os produtos Mary Kay e receber uma indicação personalizada."
                      : "Enquanto novos produtos chegam à vitrine, fale comigo para encontrar o que procura."}
                </p>
              </div>
              <a
                href={whatsappUrl(HELLO, whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="cta-primary justify-center"
              >
                <MessageCircle className="size-5" /> Conversar agora{" "}
                <ArrowUpRight className="size-4" />
              </a>
            </div>
          )}
        </div>
      </section>

      <section id="contato" className="contact-section overflow-hidden text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:grid-cols-[1fr_.75fr] md:py-24 lg:px-9">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.22em] text-white/75">
              Vamos conversar?
            </p>
            <h2 className="font-display mt-4 text-[clamp(3rem,6vw,6rem)] leading-[.95] tracking-tight">
              Sua beleza merece um momento só seu.
            </h2>
            <p className="mt-6 max-w-lg text-white/80">
              Me chame para tirar dúvidas, escolher seus produtos e descobrir novidades Mary Kay.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={whatsappUrl(HELLO, whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="cta-light"
              >
                <MessageCircle className="size-5" /> WhatsApp · (38) 99915-2538{" "}
                <ArrowUpRight className="size-4" />
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="cta-ghost"
              >
                <Instagram className="size-5" /> Instagram <ArrowUpRight className="size-4" />
              </a>
            </div>
          </div>
          <div className="contact-brand">
            <span className="text-xs font-semibold uppercase tracking-[.2em] text-primary">
              Carolaine Viana
            </span>
            <img
              src="/assets/mary-kay-logo.png"
              alt="Mary Kay"
              width={1024}
              height={683}
              loading="lazy"
            />
            <span className="text-center text-xs uppercase tracking-[.18em] text-muted-foreground">
              Beleza com carinho, todos os dias
            </span>
          </div>
        </div>
      </section>

      <footer className="bg-background">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 px-5 py-10 text-sm text-muted-foreground md:flex-row md:items-center lg:px-9">
          <div>
            <span className="brand-script text-3xl">Carolaine Viana</span>
            <p className="mt-2 text-xs">Consultora de beleza Mary Kay</p>
          </div>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 hover:text-primary"
          >
            <Instagram className="size-4" /> @{INSTAGRAM_HANDLE}
          </a>
        </div>
      </footer>
    </main>
  );
}
