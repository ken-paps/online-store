import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import type { CartItem, CartResponse, CartSummary, Product } from '@/types/api';

const EMPTY_SUMMARY: CartSummary = {
  items_count: 0,
  subtotal_kes: 0,
  delivery_fee_kes: 0,
  total_kes: 0,
};

interface StoreContextValue {
  favorites: Product[];
  favoriteIds: Set<number>;
  cartItems: CartItem[];
  cartSummary: CartSummary;
  isSyncing: boolean;
  refreshFavorites: () => Promise<void>;
  refreshCart: () => Promise<void>;
  toggleFavorite: (productId: number) => Promise<boolean>;
  addToCart: (payload: {
    product_id: number;
    size: string;
    color: string;
    quantity: number;
  }) => Promise<void>;
  updateCartQuantity: (cartItemId: number, quantity: number) => Promise<void>;
  removeCartItem: (cartItemId: number) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<Product[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartSummary, setCartSummary] = useState<CartSummary>(EMPTY_SUMMARY);
  const [isSyncing, setIsSyncing] = useState(false);

  const refreshFavorites = useCallback(async () => {
    if (!user) {
      setFavorites([]);
      return;
    }
    const res = await apiFetch<{ data: Product[] }>('/favorites');
    setFavorites(res.data);
  }, [user]);

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCartItems([]);
      setCartSummary(EMPTY_SUMMARY);
      return;
    }
    const res = await apiFetch<CartResponse>('/cart');
    setCartItems(res.data);
    setCartSummary(res.summary);
  }, [user]);

  useEffect(() => {
    if (!user) {
      setFavorites([]);
      setCartItems([]);
      setCartSummary(EMPTY_SUMMARY);
      return;
    }
    setIsSyncing(true);
    Promise.all([refreshFavorites(), refreshCart()])
      .catch(() => {
        // handled individually on screens
      })
      .finally(() => setIsSyncing(false));
  }, [user, refreshFavorites, refreshCart]);

  const toggleFavorite = useCallback(
    async (productId: number) => {
      const res = await apiFetch<{ favorited: boolean }>(`/favorites/${productId}/toggle`, {
        method: 'POST',
      });
      await refreshFavorites();
      return res.favorited;
    },
    [refreshFavorites]
  );

  const addToCart = useCallback(
    async (payload: { product_id: number; size: string; color: string; quantity: number }) => {
      await apiFetch('/cart', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      await refreshCart();
    },
    [refreshCart]
  );

  const updateCartQuantity = useCallback(
    async (cartItemId: number, quantity: number) => {
      await apiFetch(`/cart/${cartItemId}`, {
        method: 'PATCH',
        body: JSON.stringify({ quantity }),
      });
      await refreshCart();
    },
    [refreshCart]
  );

  const removeCartItem = useCallback(
    async (cartItemId: number) => {
      await apiFetch(`/cart/${cartItemId}`, {
        method: 'DELETE',
      });
      await refreshCart();
    },
    [refreshCart]
  );

  const favoriteIds = new Set(favorites.map((item) => item.id));

  return (
    <StoreContext.Provider
      value={{
        favorites,
        favoriteIds,
        cartItems,
        cartSummary,
        isSyncing,
        refreshFavorites,
        refreshCart,
        toggleFavorite,
        addToCart,
        updateCartQuantity,
        removeCartItem,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
