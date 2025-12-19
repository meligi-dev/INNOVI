import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, CartItem, Language, Product } from '../types';

// --- Auth State ---
interface AuthState {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: (user) => set({ user }),
      logout: () => set({ user: null }),
    }),
    { name: 'innovi-auth' }
  )
);

// --- Cart State ---
interface CartState {
  items: CartItem[];
  addItem: (product: Product, size: string) => void;
  removeItem: (productId: string, size: string) => void;
  clearCart: () => void;
  total: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product, size) => {
        const currentItems = get().items;
        const existingItem = currentItems.find(i => i.id === product.id && i.selectedSize === size);

        if (existingItem) {
          set({
            items: currentItems.map(i => 
              (i.id === product.id && i.selectedSize === size)
                ? { ...i, quantity: i.quantity + 1 }
                : i
            )
          });
        } else {
          set({ items: [...currentItems, { ...product, quantity: 1, selectedSize: size }] });
        }
      },
      removeItem: (id, size) => {
        set({ items: get().items.filter(i => !(i.id === id && i.selectedSize === size)) });
      },
      clearCart: () => set({ items: [] }),
      total: () => get().items.reduce((sum, item) => sum + (item.price * item.quantity), 0),
    }),
    { name: 'innovi-cart' }
  )
);

// --- Language State ---
interface LangState {
  lang: Language;
  setLang: (lang: Language) => void;
}

export const useLangStore = create<LangState>()(
  persist(
    (set) => ({
      lang: 'en',
      setLang: (lang) => set({ lang }),
    }),
    { name: 'innovi-lang' }
  )
);