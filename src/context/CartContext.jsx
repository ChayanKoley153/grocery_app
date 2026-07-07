import { createContext, useContext, useReducer, useEffect, useMemo } from "react";
import { Storage } from "../utils/storage.js";
import { Discount } from "../utils/discount.js";
import { Coupons } from "../utils/coupons.js";
import { toast } from "sonner";

const CartContext = createContext(null);

const MAX_HISTORY = 20;

function pushHistory(history, cart) {
  const next = [...history, JSON.parse(JSON.stringify(cart))];
  return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next;
}

function reducer(state, action) {
  switch (action.type) {
    case "ADD_ITEM": {
      const { product } = action;
      const existing = state.cart.find((i) => i.id === product.id);
      const newQty = existing ? existing.qty + 1 : 1;

      const cart = existing
        ? state.cart.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i))
        : [...state.cart, { ...product, qty: 1 }];

      return { ...state, cart, history: pushHistory(state.history, state.cart) };
    }

    case "DECREMENT_ITEM": {
      const { id } = action;
      const existing = state.cart.find((i) => i.id === id);
      if (!existing) return state;

      const newQty = existing.qty - 1;
      const isRemoving = newQty === 0;

      const cart = isRemoving
        ? state.cart.filter((i) => i.id !== id)
        : state.cart.map((i) => (i.id === id ? { ...i, qty: newQty } : i));

      return { ...state, cart, history: pushHistory(state.history, state.cart) };
    }

    case "REMOVE_ITEM": {
      const { id } = action;
      if (!state.cart.find((i) => i.id === id)) return state;
      const cart = state.cart.filter((i) => i.id !== id);
      return { ...state, cart, history: pushHistory(state.history, state.cart) };
    }

    case "CLEAR_CART": {
      return {
        ...state,
        cart: [],
        appliedCoupon: null,
        history: pushHistory(state.history, state.cart),
      };
    }

    case "UNDO": {
      if (state.history.length === 0) return state;
      const previousCart = state.history[state.history.length - 1];
      const newHistory = state.history.slice(0, -1);
      return { ...state, cart: previousCart, history: newHistory };
    }

    case "SET_COUPON":
      return { ...state, appliedCoupon: action.code };

    case "CLEAR_COUPON":
      return { ...state, appliedCoupon: null };

    default:
      return state;
  }
}

function initState() {
  return { cart: Storage.load(), history: [], appliedCoupon: null };
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, initState);

  useEffect(() => {
    Storage.save(state.cart);
  }, [state.cart]);

  const subtotal = useMemo(
    () => state.cart.reduce((sum, i) => sum + i.price * i.qty, 0),
    [state.cart]
  );

  const itemCount = useMemo(
    () => state.cart.reduce((sum, i) => sum + i.qty, 0),
    [state.cart]
  );

  const summary = useMemo(() => {
    const tierPercent = Discount.getPercentFor(subtotal);
    const tierDiscount = (subtotal * tierPercent) / 100;
    const couponDiscount = state.appliedCoupon
      ? Coupons.computeDiscountAmount(state.appliedCoupon, subtotal)
      : 0;
    const total = Math.max(0, subtotal - tierDiscount - couponDiscount);

    return {
      subtotal,
      tierPercent,
      tierDiscount,
      couponDiscount,
      total,
      nextTierMessage: Discount.getNextTierMessage(subtotal),
    };
  }, [subtotal, state.appliedCoupon]);

  const value = {
    cart: state.cart,
    appliedCoupon: state.appliedCoupon,
    canUndo: state.history.length > 0,
    itemCount,
    summary,
    addItem: (product) => {
      // Show toast BEFORE dispatching to avoid double-trigger in StrictMode
      const existing = state.cart.find((i) => i.id === product.id);
      const newQty = existing ? existing.qty + 1 : 1;

      toast.success(`${product.name || 'Item'} added to cart`, {
        duration: 1500,
        id: `add-${product.id}`, // Unique ID to prevent duplicate toasts
      });

      dispatch({ type: "ADD_ITEM", product });
    },
    decrementItem: (id) => dispatch({ type: "DECREMENT_ITEM", id }),
    removeItem: (id) => dispatch({ type: "REMOVE_ITEM", id }),
    clearCart: () => dispatch({ type: "CLEAR_CART" }),
    undo: () => dispatch({ type: "UNDO" }),
    applyCoupon: (code) => {
      const coupon = Coupons.validate(code);
      if (!coupon) return { ok: false, message: "That code isn't valid." };
      dispatch({ type: "SET_COUPON", code });
      const label =
        coupon.type === "percent" ? `${coupon.value}% off` : `₹${coupon.value} off`;
      return { ok: true, message: `Applied ${code.toUpperCase()} — ${label}` };
    },
    clearCoupon: () => dispatch({ type: "CLEAR_COUPON" }),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}