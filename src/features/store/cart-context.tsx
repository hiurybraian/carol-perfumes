import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import type { Perfume } from "@/lib/perfumes";

export interface CartLine {
  perfume: Perfume;
  quantity: number;
}

interface CartContextValue {
  lines: CartLine[];
  itemCount: number;
  subtotal: number;
  addItem: (perfume: Perfume) => void;
  removeItem: (perfumeId: string) => void;
  updateQuantity: (perfumeId: string, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);

  const value = useMemo<CartContextValue>(() => ({
    lines,
    itemCount: lines.reduce((total, line) => total + line.quantity, 0),
    subtotal: lines.reduce((total, line) => total + line.perfume.price * line.quantity, 0),
    addItem: (perfume) => setLines((current) => {
      const existing = current.find((line) => line.perfume.id === perfume.id);
      if (!existing) return [...current, { perfume, quantity: 1 }];
      return current.map((line) => line.perfume.id === perfume.id
        ? { ...line, quantity: Math.min(line.quantity + 1, perfume.stock) }
        : line);
    }),
    removeItem: (perfumeId) => setLines((current) => current.filter((line) => line.perfume.id !== perfumeId)),
    updateQuantity: (perfumeId, quantity) => setLines((current) => current
      .map((line) => line.perfume.id === perfumeId
        ? { ...line, quantity: Math.min(Math.max(quantity, 0), line.perfume.stock) }
        : line)
      .filter((line) => line.quantity > 0)),
    clearCart: () => setLines([]),
  }), [lines]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}