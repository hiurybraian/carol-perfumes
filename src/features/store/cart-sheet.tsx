import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { formatBRL } from "@/lib/perfumes";
import { useCart } from "./cart-context";

interface CartSheetProps { open: boolean; onOpenChange: (open: boolean) => void; }

export function CartSheet({ open, onOpenChange }: CartSheetProps) {
  const { lines, itemCount, subtotal, updateQuantity, removeItem, clearCart } = useCart();

  function handleCheckout(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!lines.length) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    if (!name || phone.length < 8) { toast.error("Preencha nome e telefone para continuar."); return; }
    const summary = lines.map((line) => `${line.quantity}x ${line.perfume.name}`).join(", ");
    const message = encodeURIComponent(`Olá, sou ${name}. Quero fazer o pedido: ${summary}. Total: ${formatBRL(subtotal)}. Telefone: ${phone}`);
    window.open(`https://wa.me/?text=${message}`, "_blank", "noopener,noreferrer");
    clearCart();
    onOpenChange(false);
    toast.success("Pedido preparado para envio no WhatsApp.");
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>
        <Button variant="pill" aria-label={`Abrir sacola com ${itemCount} itens`}><ShoppingBag />Sacola · {itemCount}</Button>
      </SheetTrigger>
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetHeader><SheetTitle className="font-display text-3xl uppercase">Sua sacola</SheetTitle><SheetDescription>Revise os itens antes de enviar o pedido.</SheetDescription></SheetHeader>
        <div className="mt-4 flex-1 space-y-3 overflow-y-auto">
          {!lines.length && <div className="grid min-h-56 place-items-center border border-dashed border-border text-center text-sm text-muted-foreground">Sua sacola está vazia.</div>}
          {lines.map(({ perfume, quantity }) => (
            <div key={perfume.id} className="grid grid-cols-[4rem_1fr_auto] gap-3 border-b border-border pb-3">
              <img src={perfume.image} alt="" width={64} height={72} className="h-20 w-16 object-cover" />
              <div><p className="font-medium">{perfume.name}</p><p className="text-xs text-muted-foreground">{formatBRL(perfume.price)}</p><div className="mt-2 flex items-center gap-2"><Button variant="luxe" size="icon" onClick={() => updateQuantity(perfume.id, quantity - 1)} aria-label="Diminuir quantidade"><Minus /></Button><span className="w-5 text-center text-sm">{quantity}</span><Button variant="luxe" size="icon" onClick={() => updateQuantity(perfume.id, quantity + 1)} aria-label="Aumentar quantidade"><Plus /></Button></div></div>
              <Button variant="ghost" size="icon" onClick={() => removeItem(perfume.id)} aria-label={`Remover ${perfume.name}`}><Trash2 /></Button>
            </div>
          ))}
        </div>
        {lines.length > 0 && <form onSubmit={handleCheckout} className="mt-5 space-y-4 border-t border-border pt-5">
          <div className="flex justify-between text-lg"><span>Subtotal</span><strong className="text-luxe">{formatBRL(subtotal)}</strong></div>
          <div className="space-y-2"><Label htmlFor="customer-name">Nome completo</Label><Input id="customer-name" name="name" autoComplete="name" required /></div>
          <div className="space-y-2"><Label htmlFor="customer-phone">WhatsApp</Label><Input id="customer-phone" name="phone" type="tel" autoComplete="tel" required /></div>
          <SheetFooter><Button variant="flame" size="lg" className="w-full" type="submit">Finalizar no WhatsApp</Button></SheetFooter>
        </form>}
      </SheetContent>
    </Sheet>
  );
}