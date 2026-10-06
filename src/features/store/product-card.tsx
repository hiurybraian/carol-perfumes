import { ArrowUpRight, MessageCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { whatsappUrl } from "@/lib/contact";
import { formatBRL, type Product } from "@/lib/products";

interface ProductCardProps {
  product: Product;
  whatsapp: string;
}

export function ProductCard({ product, whatsapp }: ProductCardProps) {
  const orderUrl = whatsappUrl(`Olá, Carol, estou interessada no ${product.name}`, whatsapp);
  return <article className="product-card group overflow-hidden border border-border bg-card">
    <div className="relative aspect-[4/4.5] overflow-hidden bg-secondary">
      <img src={product.image} alt={product.name} width={product.imageWidth} height={product.imageHeight} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.04]" />
      <span className="absolute left-4 top-4 rounded-full bg-background/95 px-3 py-1 text-[.65rem] font-bold uppercase tracking-[.15em] text-primary">{product.category}</span>
    </div>
    <div className="p-5 sm:p-6">
      <p className="text-xs uppercase tracking-[.15em] text-muted-foreground">{product.brand}{product.sizeLabel ? ` · ${product.sizeLabel}` : ""}</p>
      <h3 className="font-display mt-2 text-2xl leading-tight">{product.name}</h3>
      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{product.description}</p>
      <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-5">
        <strong className="text-lg text-primary">{formatBRL(product.price)}</strong>
        <Dialog>
          <DialogTrigger asChild><Button variant="luxe" size="sm" aria-label={`Ver detalhes de ${product.name}`}>Detalhes <ArrowUpRight /></Button></DialogTrigger>
          <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto p-0">
            <div className="grid md:grid-cols-2">
              <img src={product.image} alt={product.name} width={product.imageWidth} height={product.imageHeight} className="h-full max-h-[70vh] w-full object-cover" />
              <div className="flex flex-col justify-center p-6 sm:p-8">
                <p className="eyebrow">{product.brand} · {product.category}</p>
                <DialogTitle className="font-display mt-3 text-4xl">{product.name}</DialogTitle>
                <DialogDescription className="mt-4 text-base leading-relaxed">{product.description}</DialogDescription>
                {product.sizeLabel && <p className="mt-5 text-sm text-muted-foreground">Apresentação: {product.sizeLabel}</p>}
                <strong className="mt-7 text-2xl text-primary">{formatBRL(product.price)}</strong>
                <a className="cta-primary mt-5" href={orderUrl} target="_blank" rel="noopener noreferrer"><MessageCircle className="size-4" /> Perguntar por este produto <ArrowUpRight className="size-4" /></a>
                <p className="mt-3 text-xs text-muted-foreground">Disponibilidade e entrega confirmadas diretamente com a Carolaine.</p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <a className="cta-primary mt-4 w-full" href={orderUrl} target="_blank" rel="noopener noreferrer"><MessageCircle className="size-4" /> Quero este produto <ArrowUpRight className="size-4" /></a>
    </div>
  </article>;
}
