import type { CartState } from "./cartSlice";

const CART_STORAGE_KEY = "guest_cart_state";

const fallbackCartState: CartState = {
  items: [],
  totalQuantity: 0,
  voucher: null,
};

export const loadCartState = (): CartState => {
  if (typeof window === "undefined") {
    return fallbackCartState;
  }

  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      return fallbackCartState;
    }

    const parsed = JSON.parse(raw) as Partial<CartState>;

    return {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      totalQuantity:
        typeof parsed.totalQuantity === "number" ? parsed.totalQuantity : 0,
      voucher: parsed.voucher ?? null,
    };
  } catch (error) {
    console.error("Failed to load cart from localStorage", error);
    return fallbackCartState;
  }
};

export const saveCartState = (state: CartState): void => {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error("Failed to save cart to localStorage", error);
  }
};
