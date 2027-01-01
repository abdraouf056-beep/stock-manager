const STORAGE_KEY = "stock_manager_v1_fr";

const defaultState = {
  products: [
    { id: "p1", sku: "SKU-101", name: "Filtre à huile", category: "Filtres", cost: 450, price: 700, qty: 18, reorder: 5 },
    { id: "p2", sku: "SKU-102", name: "Huile moteur 5W-40 (5L)", category: "Lubrifiants", cost: 3200, price: 4200, qty: 4, reorder: 6 },
    { id: "p3", sku: "SKU-103", name: "Filtre à air", category: "Filtres", cost: 600, price: 950, qty: 12, reorder: 5 },
    { id: "p4", sku: "SKU-104", name: "Filtre à carburant", category: "Filtres", cost: 850, price: 1300, qty: 0, reorder: 5 },
    { id: "p5", sku: "SKU-105", name: "Plaquettes de frein avant", category: "Freinage", cost: 2100, price: 3100, qty: 9, reorder: 4 }
  ],
  sales: [],
  movements: []
};

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    return {
      products: Array.isArray(parsed.products) ? parsed.products : structuredClone(defaultState.products),
      sales: Array.isArray(parsed.sales) ? parsed.sales : [],
      movements: Array.isArray(parsed.movements) ? parsed.movements : []
    };
  } catch {
    return structuredClone(defaultState);
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function addMovement(state, { type, productName, qty, ref }) {
  state.movements.unshift({
    type,
    productName,
    qty,
    ref,
    date: new Date().toLocaleString("fr-FR")
  });
}

