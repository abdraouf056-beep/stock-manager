import { saveState, addMovement } from "./state.js";
import { STOCK_CATALOG } from "./catalog.js";
import { t } from "./i18n.js";

let activeFilter = "all";

export function getStockStatus(product) {
  if (product.qty <= 0) return { key: "out", label: t("statusOut"), cls: "pill-out" };
  if (product.qty <= product.reorder) return { key: "low", label: t("statusLow"), cls: "pill-low" };
  return { key: "ok", label: t("statusOk"), cls: "pill-ok" };
}

export function initInventoryTabs(onUpdate) {
  document.querySelectorAll("#inventory-tabs .tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#inventory-tabs .tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.filter;
      onUpdate();
    });
  });
}

export function initInventory(state, onUpdate) {
  const form = document.getElementById("product-form");
  const search = document.getElementById("inv-search");
  const cancelBtn = document.getElementById("cancel-edit-btn");
  const catalogBtn = document.getElementById("load-catalog-btn");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const editId = document.getElementById("p-id").value;
    const data = {
      sku: document.getElementById("p-sku").value.trim(),
      name: document.getElementById("p-name").value.trim(),
      category: document.getElementById("p-category").value.trim(),
      cost: Number(document.getElementById("p-cost").value),
      price: Number(document.getElementById("p-price").value),
      qty: Number(document.getElementById("p-qty").value),
      reorder: Number(document.getElementById("p-reorder").value)
    };

    if (editId) {
      const product = state.products.find((p) => p.id === editId);
      if (product) {
        const diff = data.qty - product.qty;
        Object.assign(product, data);
        if (diff !== 0) {
          addMovement(state, {
            type: diff > 0 ? "IN" : "ADJUST",
            productName: product.name,
            qty: diff,
            ref: t("refEdit")
          });
        }
      }
    } else {
      const product = { id: "p" + Date.now(), ...data };
      state.products.unshift(product);
      addMovement(state, {
        type: "IN",
        productName: product.name,
        qty: product.qty,
        ref: t("refAdd")
      });
    }

    saveState(state);
    resetForm();
    onUpdate();
  });

  cancelBtn.addEventListener("click", resetForm);
  search.addEventListener("input", () => renderInventory(state, onUpdate));

  catalogBtn?.addEventListener("click", () => {
    const existingSkus = new Set(state.products.map((p) => String(p.sku).toLowerCase()));
    let addedCount = 0;

    for (const item of STOCK_CATALOG) {
      if (!existingSkus.has(String(item.sku).toLowerCase())) {
        state.products.push({
          ...item,
          id: item.id || `p_${Date.now()}_${addedCount}`
        });
        addMovement(state, {
          type: "IN",
          productName: item.name,
          qty: item.qty,
          ref: t("kpiCatalogSub")
        });
        addedCount++;
      }
    }

    if (addedCount > 0) {
      saveState(state);
      onUpdate();
    }

    alert(
      addedCount > 0
        ? (document.documentElement.lang === "ar"
            ? `تمت إضافة ${addedCount} منتج(ات)`
            : `Ajouté : ${addedCount} produit(s)`)
        : (document.documentElement.lang === "ar"
            ? "جميع منتجات الكتالوج موجودة بالفعل."
            : "Tous les produits du catalogue sont déjà présents.")
    );
  });
}

export function resetForm() {
  document.getElementById("product-form").reset();
  document.getElementById("p-id").value = "";
  document.getElementById("p-reorder").value = "5";
  document.getElementById("product-form-title").textContent = t("addProductTitle");
  document.getElementById("save-product-btn").textContent = t("saveBtn");
  document.getElementById("cancel-edit-btn").style.display = "none";
}

export function renderInventory(state, onUpdate) {
  const tbody = document.getElementById("inventory-body");
  const q = (document.getElementById("inv-search").value || "").toLowerCase();
  const cur = t("currency");

  const list = state.products.filter((p) => {
    const matchesQ =
      String(p.name).toLowerCase().includes(q) ||
      String(p.sku).toLowerCase().includes(q) ||
      String(p.category).toLowerCase().includes(q);
    const statusKey = getStockStatus(p).key;
    const matchesTab = activeFilter === "all" || statusKey === activeFilter;
    return matchesQ && matchesTab;
  });

  tbody.innerHTML =
    list
      .map((p) => {
        const status = getStockStatus(p);
        return `
          <tr>
            <td>${p.sku}</td>
            <td><strong>${p.name}</strong></td>
            <td>${p.category}</td>
            <td>${Number(p.cost).toFixed(2)} ${cur}</td>
            <td>${Number(p.price).toFixed(2)} ${cur}</td>
            <td>${p.qty}</td>
            <td><span class="pill ${status.cls}">${status.label}</span></td>
            <td>
              <div class="action-group">
                <button class="btn btn-sm btn-primary" data-restock="${p.id}">${t("restockBtn")}</button>
                <button class="btn btn-sm" data-edit="${p.id}">${t("editBtn")}</button>
                <button class="btn btn-sm btn-danger" data-del="${p.id}">${t("deleteBtn")}</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("") ||
    `<tr><td colspan="8" style="text-align:center;color:var(--muted);">${t("noProduct")}</td></tr>`;

  tbody.querySelectorAll("[data-restock]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const product = state.products.find((p) => p.id === btn.dataset.restock);
      if (!product) return;
      const added = Number(prompt(t("restockPrompt", { name: product.name }), "10"));
      if (Number.isFinite(added) && added > 0) {
        product.qty += added;
        addMovement(state, {
          type: "IN",
          productName: product.name,
          qty: added,
          ref: t("refRestock")
        });
        saveState(state);
        onUpdate();
      }
    });
  });

  tbody.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = state.products.find((x) => x.id === btn.dataset.edit);
      if (!p) return;
      document.getElementById("p-id").value = p.id;
      document.getElementById("p-sku").value = p.sku;
      document.getElementById("p-name").value = p.name;
      document.getElementById("p-category").value = p.category;
      document.getElementById("p-cost").value = p.cost;
      document.getElementById("p-price").value = p.price;
      document.getElementById("p-qty").value = p.qty;
      document.getElementById("p-reorder").value = p.reorder;
      document.getElementById("product-form-title").textContent = t("editProductTitle");
      document.getElementById("save-product-btn").textContent = t("updateBtn");
      document.getElementById("cancel-edit-btn").style.display = "inline-block";
      document.getElementById("product-form").scrollIntoView({ behavior: "smooth" });
    });
  });

  tbody.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = state.products.findIndex((p) => p.id === btn.dataset.del);
      if (idx > -1 && confirm(t("confirmDelete"))) {
        state.products.splice(idx, 1);
        saveState(state);
        onUpdate();
      }
    });
  });
}
