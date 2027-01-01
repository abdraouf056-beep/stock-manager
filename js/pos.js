import { saveState, addMovement } from "./state.js";

let cart = [];

export function initPOS(state, onUpdate) {
  document.getElementById("pos-search").addEventListener("input", () => renderPOS(state));
  document.getElementById("print-receipt-btn").addEventListener("click", () => window.print());
  document.getElementById("close-receipt-btn").addEventListener("click", () => {
    document.getElementById("receipt-area").style.display = "none";
  });

  document.getElementById("checkout-btn").addEventListener("click", () => {
    if (cart.length === 0) return;

    let total = 0;
    let profit = 0;
    const invoiceNo = "INV-" + String(state.sales.length + 1).padStart(4, "0");

    for (const item of cart) {
      const product = state.products.find((p) => p.id === item.id);
      if (!product || product.qty < item.qty) {
        alert(`Stock insuffisant pour : ${product ? product.name : ""}`);
        return;
      }
    }

    cart.forEach((item) => {
      const product = state.products.find((p) => p.id === item.id);
      product.qty -= item.qty;
      total += item.qty * product.price;
      profit += item.qty * (product.price - product.cost);
      addMovement(state, { type: "OUT", productName: product.name, qty: -item.qty, ref: invoiceNo });
    });

    const sale = {
      invoiceNo,
      date: new Date().toLocaleString("fr-FR"),
      total,
      profit,
      items: cart.map((c) => ({ ...c }))
    };

    state.sales.unshift(sale);
    cart = [];
    saveState(state);
    renderCart();
    onUpdate();
    showReceipt(sale);
  });
}

function showReceipt(sale) {
  const area = document.getElementById("receipt-area");
  const content = document.getElementById("receipt-content");
  content.innerHTML = `
    <div class="receipt-header">
      <strong>StockPro</strong><br />
      Facture N° : ${sale.invoiceNo}<br />
      <small>${sale.date}</small>
    </div>
    <table class="receipt-table">
      <thead><tr><th>Produit</th><th>Qté</th><th>P.U</th><th>Total</th></tr></thead>
      <tbody>
        ${sale.items.map((i) => `
          <tr>
            <td>${i.name}</td>
            <td>${i.qty}</td>
            <td>${i.price.toFixed(2)}</td>
            <td>${(i.qty * i.price).toFixed(2)}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
    <div style="text-align:right; font-size:1.1rem;">
      <strong>Total à payer : ${sale.total.toFixed(2)} DA</strong>
    </div>
  `;
  area.style.display = "block";
}

export function renderPOS(state) {
  const container = document.getElementById("pos-products");
  const q = (document.getElementById("pos-search").value || "").toLowerCase();
  const list = state.products.filter((p) => p.name.toLowerCase().includes(q) && p.qty > 0);

  container.innerHTML = list.map((p) => `
    <div class="pos-item" data-add="${p.id}">
      <strong>${p.name}</strong>
      <div>${p.price.toFixed(2)} DA</div>
      <small>Disponible : ${p.qty}</small>
    </div>
  `).join("") || "<p style='color:var(--muted)'>Aucun produit disponible</p>";

  container.querySelectorAll("[data-add]").forEach((el) => {
    el.addEventListener("click", () => {
      const p = state.products.find((x) => x.id === el.dataset.add);
      const existing = cart.find((c) => c.id === p.id);
      if (existing) {
        if (existing.qty < p.qty) existing.qty++;
      } else {
        cart.push({ id: p.id, name: p.name, price: p.price, qty: 1 });
      }
      renderCart();
    });
  });

  renderCart();
}

function renderCart() {
  const box = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");
  let sum = 0;

  box.innerHTML = cart.map((item, idx) => {
    const line = item.qty * item.price;
    sum += line;
    return `
      <div class="cart-row">
        <span>${item.name} × ${item.qty}</span>
        <div>
          <strong>${line.toFixed(2)} DA</strong>
          <button class="btn btn-sm" data-rm="${idx}" style="margin-left:6px;">×</button>
        </div>
      </div>
    `;
  }).join("") || "<p style='color:var(--muted)'>Le panier est vide</p>";

  box.querySelectorAll("[data-rm]").forEach((btn) => {
    btn.addEventListener("click", () => {
      cart.splice(Number(btn.dataset.rm), 1);
      renderCart();
    });
  });

  totalEl.textContent = `${sum.toFixed(2)} DA`;
}
