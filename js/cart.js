const storageKey = "apex-cart";

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    return Object.fromEntries(
      Object.entries(saved).filter(
        ([id, quantity]) =>
          /^\d+$/.test(id) &&
          Number.isInteger(quantity) &&
          quantity > 0 &&
          quantity <= 999,
      ),
    );
  } catch {
    return {};
  }
}

export const cart = loadCart();

export function saveCart() {
  localStorage.setItem(storageKey, JSON.stringify(cart));
}

export function cartCount() {
  return Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
}

export function cartLines(products) {
  const byId = new Map(
    products.map((product) => [String(product.id), product]),
  );
  return Object.entries(cart).map(([id, quantity]) => ({
    id,
    quantity,
    product: byId.get(id),
  }));
}

export function cartTotal(lines) {
  return lines.reduce(
    (sum, { product, quantity }) => sum + (product?.price ?? 0) * quantity,
    0,
  );
}
