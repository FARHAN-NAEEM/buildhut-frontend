import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Product {
  id: string;
  name: string;
  shortDescription: string | null;
  price: number;
  imageUrl: string | null;
}

interface CartItem {
  product: Product;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  isCartOpen: boolean;
  theme: "light" | "dark"; // 👈 নতুন থিম স্টেট
}

const initialState: CartState = {
  items: [],
  isCartOpen: false,
  theme: "dark", // আপনার পছন্দ অনুযায়ী বাই-ডিফল্ট ডার্ক মোড
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<Product>) => {
      const existingItem = state.items.find(item => item.product.id === action.payload.id);
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({ product: action.payload, quantity: 1 });
      }
      state.isCartOpen = true;
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item.product.id !== action.payload);
    },
    updateQuantity: (state, action: PayloadAction<{ id: string; quantity: number }>) => {
      const item = state.items.find(item => item.product.id === action.payload.id);
      if (item && action.payload.quantity > 0) {
        item.quantity = action.payload.quantity;
      }
    },
    setIsCartOpen: (state, action: PayloadAction<boolean>) => {
      state.isCartOpen = action.payload;
    },
    setCartData: (state, action: PayloadAction<CartItem[]>) => {
      state.items = action.payload;
    },
    clearCart: (state) => {
      state.items = [];
    },
    // 🎨 থিম টগল করার নতুন লজিক
    toggleTheme: (state) => {
      state.theme = state.theme === "light" ? "dark" : "light";
    }
  },
});

export const { addToCart, removeFromCart, updateQuantity, setIsCartOpen, setCartData, clearCart, toggleTheme } = cartSlice.actions;
export default cartSlice.reducer;