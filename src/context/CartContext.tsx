import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem, Producto } from "../types";

// 🔥 SQLITE
import {
  addToCartDB,
  getCartDB,
  incCartDB,
  decCartDB,
  removeFromCartDB,
  clearCartDB,
} from "../database/queries/carrito";

interface CartCtx {
  items: CartItem[];
  add: (p: Producto) => void;
  inc: (id: string) => void;
  dec: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
  totalQty: number;
  subtotal: number;
}

const Ctx = createContext<CartCtx | null>(null);

export const CartProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);

  // ======================================
  // 🔥 CARGAR DESDE SQLITE AL INICIAR
  // ======================================
  useEffect(() => {
    getCartDB((lista) => {
      setItems(lista);
    });
  }, []);

  // ======================================
  // 🔥 ADD
  // ======================================
  const add = (p: Producto) => {
    setItems((prev) => {
      const i = prev.findIndex((x) => x.producto.id === p.id);

      if (i >= 0) {
        const copy = [...prev];
        copy[i] = { ...copy[i], qty: copy[i].qty + 1 };

        // Guardar en SQLite
        incCartDB(p.id);
        return copy;
      }

      // Guardar en SQLite
      addToCartDB(p);

      return [...prev, { producto: p, qty: 1 }];
    });
  };

  // ======================================
  // 🔥 INC
  // ======================================
  const inc = (id: string) => {
    incCartDB(id);
    setItems((prev) =>
      prev.map((x) =>
        x.producto.id === id ? { ...x, qty: x.qty + 1 } : x
      )
    );
  };

  // ======================================
  // 🔥 DEC
  // ======================================
  const dec = (id: string) => {
    decCartDB(id); // si queda 0, SQLite lo borra
    setItems((prev) =>
      prev
        .map((x) =>
          x.producto.id === id ? { ...x, qty: x.qty - 1 } : x
        )
        .filter((x) => x.qty > 0)
    );
  };

  // ======================================
  // 🔥 REMOVE
  // ======================================
  const remove = (id: string) => {
    removeFromCartDB(id);
    setItems((prev) => prev.filter((x) => x.producto.id !== id));
  };

  // ======================================
  // 🔥 CLEAR
  // ======================================
  const clear = () => {
    clearCartDB();
    setItems([]);
  };

  // ======================================
  // 🔥 TOTAL QTY + SUBTOTAL
  // ======================================
  const { totalQty, subtotal } = useMemo(() => {
    const totalQty = items.reduce((n, x) => n + x.qty, 0);
    const subtotal = items.reduce((n, x) => n + x.qty * x.producto.precio, 0);
    return { totalQty, subtotal };
  }, [items]);

  const value = { items, add, inc, dec, remove, clear, totalQty, subtotal };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useCart = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider/>");
  return ctx;
};
