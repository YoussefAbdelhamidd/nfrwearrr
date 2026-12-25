"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { syncRemoteCart } from "@/app/actions/cart";
import { UI_ONLY } from "@/lib/ui-mode";

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  price: number;
  currency: string;
  image: string;
  size: string;
  color: string;
  quantity: number;
  variantId: number;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  isOpen: boolean;
  searchOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  addItems: (items: Array<Omit<CartItem, "quantity"> & { quantity?: number }>) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  itemKey: (item: Pick<CartItem, "productId" | "size" | "color">) => string;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "nfr-cart-v2";
const CART_EVENT = "nfr-cart-change";
const EMPTY_CART: CartItem[] = [];

let cachedRaw: string | null = null;
let cachedItems: CartItem[] = EMPTY_CART;

function itemKey(item: Pick<CartItem, "productId" | "size" | "color">) {
  return `${item.productId}::${item.size}::${item.color}`;
}

function parseCart(raw: string | null): CartItem[] {
  if (!raw) return EMPTY_CART;
  try {
    const parsed = JSON.parse(raw) as CartItem[];
    if (!Array.isArray(parsed)) return EMPTY_CART;
    return parsed.filter((item) => item && typeof item.variantId === "number");
  } catch {
    return EMPTY_CART;
  }
}

function getSnapshot(): CartItem[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === cachedRaw) return cachedItems;
  cachedRaw = raw;
  cachedItems = parseCart(raw);
  return cachedItems;
}

function getServerSnapshot() {
  return EMPTY_CART;
}

function writeStoredCart(items: CartItem[]) {
  const next = items.length > 0 ? items : EMPTY_CART;
  const raw = JSON.stringify(next);
  cachedRaw = raw;
  cachedItems = next;
  localStorage.setItem(STORAGE_KEY, raw);
  window.dispatchEvent(new Event(CART_EVENT));
  if (!UI_ONLY) {
    void syncRemoteCart(
      next.map((item) => ({ variantId: item.variantId, quantity: item.quantity })),
    );
  }
}

function subscribeCart(onStoreChange: () => void) {
  const onStorage = () => {
    cachedRaw = null;
    onStoreChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CART_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CART_EVENT, onStoreChange);
  };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(subscribeCart, getSnapshot, getServerSnapshot);
  const [isOpen, setIsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const addItem = useCallback(
    (incoming: Omit<CartItem, "quantity"> & { quantity?: number }) => {
      const qty = incoming.quantity ?? 1;
      const prev = getSnapshot();
      const key = itemKey(incoming);
      const existing = prev.find((i) => itemKey(i) === key);
      const next = existing
        ? prev.map((i) =>
            itemKey(i) === key ? { ...i, quantity: i.quantity + qty } : i,
          )
        : [...prev, { ...incoming, quantity: qty }];
      writeStoredCart(next);
      setIsOpen(true);
    },
    [],
  );

  const addItems = useCallback(
    (incomingList: Array<Omit<CartItem, "quantity"> & { quantity?: number }>) => {
      if (incomingList.length === 0) return;
      let next = [...getSnapshot()];
      for (const incoming of incomingList) {
        const qty = incoming.quantity ?? 1;
        const key = itemKey(incoming);
        const existing = next.find((i) => itemKey(i) === key);
        next = existing
          ? next.map((i) =>
              itemKey(i) === key ? { ...i, quantity: i.quantity + qty } : i,
            )
          : [...next, { ...incoming, quantity: qty }];
      }
      writeStoredCart(next);
      setIsOpen(true);
    },
    [],
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    writeStoredCart(
      getSnapshot()
        .map((i) => (itemKey(i) === key ? { ...i, quantity } : i))
        .filter((i) => i.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    writeStoredCart(getSnapshot().filter((i) => itemKey(i) !== key));
  }, []);

  const clearCart = useCallback(() => {
    writeStoredCart([]);
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((n, i) => n + i.quantity, 0),
      subtotal: items.reduce((n, i) => n + i.price * i.quantity, 0),
      isOpen,
      searchOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      toggleCart: () => setIsOpen((v) => !v),
      openSearch: () => setSearchOpen(true),
      closeSearch: () => setSearchOpen(false),
      addItem,
      addItems,
      updateQuantity,
      removeItem,
      clearCart,
      itemKey,
    }),
    [items, isOpen, searchOpen, addItem, addItems, updateQuantity, removeItem, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
