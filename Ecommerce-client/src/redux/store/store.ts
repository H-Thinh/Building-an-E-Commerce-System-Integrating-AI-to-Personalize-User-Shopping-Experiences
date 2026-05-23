import { configureStore } from "@reduxjs/toolkit";

import authReducer from "../auth/authSlice";
import cartReducer from "../cart/cartSlice";
import orderReducer from "../order/orderSlice";
import { saveCartState } from "../cart/cartStorage";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    order: orderReducer,
  },
});

store.subscribe(() => {
  saveCartState(store.getState().cart);
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
