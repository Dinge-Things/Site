// Simple in-memory cart store since we're not using Shopify
// In production, you might want to use session storage or a light database

export interface CartItem {
  id: string;
  productId: string;
  productHandle: string;
  productTitle: string;
  variantId: string;
  variantTitle: string;
  quantity: number;
  featuredImage: {
    url: string;
    altText: string;
  };
  selectedOptions: Array<{
    name: string;
    value: string;
  }>;
}

export interface Cart {
  id: string;
  lines: CartItem[];
  totalQuantity: number;
}

// Store cart data in JSON format that can be serialized
export const createCart = (): Cart => ({
  id: crypto.randomUUID(),
  lines: [],
  totalQuantity: 0
});

export const addToCart = (cart: Cart, item: CartItem): Cart => {
  const existingItem = cart.lines.find(
    (line) => line.variantId === item.variantId
  );

  if (existingItem) {
    existingItem.quantity += item.quantity;
  } else {
    cart.lines.push(item);
  }

  cart.totalQuantity = cart.lines.reduce(
    (total, line) => total + line.quantity,
    0
  );

  return cart;
};

export const removeFromCart = (cart: Cart, variantId: string): Cart => {
  cart.lines = cart.lines.filter((line) => line.variantId !== variantId);
  cart.totalQuantity = cart.lines.reduce(
    (total, line) => total + line.quantity,
    0
  );
  return cart;
};

export const updateCartItemQuantity = (
  cart: Cart,
  variantId: string,
  quantity: number
): Cart => {
  const item = cart.lines.find((line) => line.variantId === variantId);
  if (item) {
    if (quantity <= 0) {
      return removeFromCart(cart, variantId);
    }
    item.quantity = quantity;
  }

  cart.totalQuantity = cart.lines.reduce(
    (total, line) => total + line.quantity,
    0
  );

  return cart;
};
