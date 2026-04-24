import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { User, Product } from '../types';
import { appConfigService } from '../services/api';

interface CartItem {
  product: Product;
  quantity: number;
}

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  companyLogoUrl: string;
  setCompanyLogoUrl: (companyLogoUrl: string) => void;
  cart: CartItem[];
  addToCart: (product: Product, quantity: number) => void;
  removeFromCart: (productId: number) => void;
  updateCartQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  getTotalItems: () => number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('currentUser');
    return stored ? JSON.parse(stored) : null;
  });

  const [cart, setCart] = useState<CartItem[]>([]);
  const [companyLogoUrl, setCompanyLogoUrlState] = useState<string>(() => {
    return localStorage.getItem('companyLogoUrl') || '';
  });

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const response = await appConfigService.getConfig();
        const logo = response.data.companyLogoUrl || '';
        setCompanyLogoUrlState(logo);
        localStorage.setItem('companyLogoUrl', logo);
      } catch (err) {
        // Keep local persisted value when API is unavailable.
      }
    };

    fetchConfig();
  }, []);

  const setCompanyLogoUrl = useCallback((companyLogoUrl: string) => {
    setCompanyLogoUrlState(companyLogoUrl);
    localStorage.setItem('companyLogoUrl', companyLogoUrl);
  }, []);

  const addToCart = useCallback((product: Product, quantity: number = 1) => {
    setCart((prev) => {
      if (product.quantity <= 0) {
        return prev;
      }

      const existing = prev.find((item) => item.product.id === product.id);
      const safeQuantityToAdd = Math.max(1, quantity);

      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                quantity: Math.min(item.quantity + safeQuantityToAdd, product.quantity),
                product,
              }
            : item
        );
      }

      return [...prev, { product, quantity: Math.min(safeQuantityToAdd, product.quantity) }];
    });
  }, []);

  const removeFromCart = useCallback((productId: number) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const updateCartQuantity = useCallback((productId: number, quantity: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id !== productId) {
            return item;
          }

          if (quantity <= 0 || item.product.quantity <= 0) {
            return null;
          }

          return {
            ...item,
            quantity: Math.min(quantity, item.product.quantity),
          };
        })
        .filter((item): item is CartItem => item !== null)
    );
  }, [removeFromCart]);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const getTotalPrice = useCallback(() => {
    return cart.reduce((total, item) => total + item.product.price * item.quantity, 0);
  }, [cart]);

  const getTotalItems = useCallback(() => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  }, [cart]);

  const value: AppContextType = {
    currentUser,
    setCurrentUser,
    companyLogoUrl,
    setCompanyLogoUrl,
    cart,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    getTotalPrice,
    getTotalItems,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
