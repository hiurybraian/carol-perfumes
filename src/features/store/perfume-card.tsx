import { Eye, ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { formatBRL, type Perfume } from "@/lib/perfumes";

interface PerfumeCardProps {
  perfume: Perfume;
  onAdd: (perfume: Perfume) => void;
  canOrder: boolean;
}

export function PerfumeCard({ perfume, onAdd, canOrder }: PerfumeCardProps) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-luxe/50">
      <div className="relative aspect-[6/7] overflow-hidden bg-secondary">
        <img
          src={perfume.image}
          alt={`Frasco do perfume ${perfume.name}`}
          width={perfume.imageWidth}
          height={perfume.imageHeight}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.025]"
        />
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="luxe" size="icon" className="absolute right-3 top-3 bg-background/80 backdrop-blur" aria-label={`Ver detalhes de ${perfume.name}`}>
              <Eye />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto p-0">
            <div className="grid md:grid-cols-2">
              <img src={perfume.image} alt={`Frasco do perfume ${perfume.name}`} width={perfume.imageWidth} height={perfume.imageHeight} className="h-full max-h-[70vh] w-full object-cover" />
              <div className="flex flex-col p-6 sm:p-8">
                <p className="eyebrow">{perfume.family} · {perfume.concentration}</p>
                <DialogTitle className="mt-3 font-display text-4xl uppercase sm:text-5xl">{perfume.name}</DialogTitle>
                <DialogDescription className="mt-3 text-base">{perfume.description}</DialogDescription>
                <div className="mt-7 space-y-4">
                  {Object.entries({ Saída: perfume.notes.top, Corpo: perfume.notes.heart, Fundo: perfume.notes.base }).map(([label, notes]) => (
                    <div key={label} className="grid grid-cols-[5rem_1fr] gap-4 border-b border-border pb-4 last:border-0">
                      <span className="font-display text-lg uppercase text-luxe">{label}</span>
                      <span className="text-sm text-muted-foreground">{notes}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-7 flex items-end justify-between">
                  <div><strong className="text-xl text-luxe">{formatBRL(perfume.price)}</strong><p className="text-xs text-muted-foreground">{perfume.volumeMl} ml · {perfume.stock} em estoque</p></div>
                  <Button variant="flame" disabled={!canOrder || perfume.stock < 1} onClick={() => onAdd(perfume)}><ShoppingBag />{perfume.stock < 1 ? "Esgotado" : "Adicionar"}</Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <div className="p-5">
        <p className="text-xs uppercase text-muted-foreground">{perfume.brand} · {perfume.family}</p>
        <h3 className="mt-1 font-display text-2xl uppercase">{perfume.name}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{perfume.description}</p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="font-bold text-luxe">{formatBRL(perfume.price)}</span>
          <Button variant="flame" size="sm" disabled={!canOrder || perfume.stock < 1} onClick={() => onAdd(perfume)}><ShoppingBag />{perfume.stock < 1 ? "Esgotado" : "Sacola"}</Button>
        </div>
      </div>
    </article>
  );
}
