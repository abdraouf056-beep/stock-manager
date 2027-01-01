import { loadState } from "./state.js";
import { initInventory, initInventoryTabs, renderInventory, getStockStatus } from "./inventory.js";
import { initPOS, renderPOS } from "./pos.js";
import { initReports, renderReports } from "./reports.js";
import { getLang, setLang, applyDocumentLang, t } from "./i18n.js";

const state = loadState();
let currentView = "dashboard";

function renderLineChart(container, values) {
  const data = values.length ? values : [0, 0, 0, 0];
  const max = Math.max(...data, 1);
  const w = 420, h = 150, pad = 20;
  const pts = data.map((v, i) => {
    const x = pad + (i * (w - pad * 2)) / Math.max(data.length - 1, 1);
    const y = h - pad - (v / max) * (h - pad * 2);
    return `${x},${y}`;
  }).join(" ");

  container.innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;">
      <polyline fill="none" stroke="#1d4ed8" stroke-width="3" points="${pts}" />
    </svg>
  `;
}

function renderDonut(container, legend, ok, low, out) {
  const total = Math.max(ok + low + out, 1);
  const r = 44, c = 2 * Math.PI * r;
  const okLen = (ok / total) * c;
  const lowLen = (low / total) * c;
  const outLen = (out / total) * c;

  container.innerHTML = `
    <svg width="116" height="116" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="${r}" fill="none" stroke="#e2e8f0" stroke-width="14"/>
      <circle cx="60" cy="60" r="${r}" fill="none" stroke="#16a34a" stroke-width="14"
        stroke-dasharray="${okLen} ${c}" transform="rotate(-90 60 60)"/>
      <circle cx="60" cy="60" r="${r}" fill="none" stroke="#d97706" stroke-width="14"
        stroke-dasharray="${lowLen} ${c}" stroke-dashoffset="${-okLen}" transform="rotate(-90 60 60)"/>
      <circle cx="60" cy="60" r="${r}" fill="none" stroke="#dc2626" stroke-width="14"
        stroke-dasharray="${outLen} ${c}" stroke-dashoffset="${-(okLen + lowLen)}" transform="rotate(-90 60 60)"/>
    </svg>
  `;

  legend.innerHTML = `
    <div class="legend-row"><span><i class="dot" style="background:#16a34a"></i>${t("statusOk")}</span><strong>${ok}</strong></div>
    <div class="legend-row"><span><i class="dot" style="background:#d97706"></i>${t("statusLow")}</span><strong>${low}</strong></div>
    <div class="legend-row"><span><i class="dot" style="background:#dc2626"></i>${t("statusOut")}</span><strong>${out}</strong></div>
  `;
}

function renderDashboard() {
  const cur = t("currency");
  const totalSales = state.sales.reduce((a, s) => a + s.total, 0);
  const totalProfit = state.sales.reduce((a, s) => a + s.profit, 0);
  const stockValue = state.products.reduce((a, p) => a + p.cost * p.qty, 0);

  let ok = 0, low = 0, out = 0;
  state.products.forEach((p) => {
    const k = getStockStatus(p).key;
    if (k === "ok") ok++; else if (k === "low") low++; else out++;
  });

  document.getElementById("kpi-stock-value").textContent = `${stockValue.toFixed(2)} ${cur}`;
  document.getElementById("kpi-sales-sub").textContent = t("kpiSalesSub", { v: `${totalSales.toFixed(2)} ${cur}` });
  document.getElementById("kpi-products").textContent = state.products.length;
  document.getElementById("kpi-low").textContent = low;
  document.getElementById("kpi-out").textContent = out;
  document.getElementById("kpi-profit").textContent = t("kpiProfitSub", { v: `${totalProfit.toFixed(2)} ${cur}` });
  document.getElementById("low-stock-badge").textContent = t("alerts", { n: low + out });

  const salesSeries = state.sales.slice(0, 7).reverse().map((s) => s.total);
  renderLineChart(document.getElementById("value-chart"), salesSeries);
  renderDonut(document.getElementById("status-donut"), document.getElementById("status-legend"), ok, low, out);

  const lowItems = state.products.filter((p) => p.qty <= p.reorder).slice(0, 4);
  document.getElementById("low-stock-list").innerHTML = lowItems.map((p) => `
    <div class="low-list-item">
      <div><strong>${p.name}</strong><div style="font-size:0.76rem;color:var(--muted)">${p.sku}</div></div>
      <span class="pill ${getStockStatus(p).cls}">${p.qty}</span>
    </div>
  `).join("") || `<p style='color:var(--muted);font-size:0.86rem;'>${t("noAlert")}</p>`;

  document.getElementById("recent-sales-body").innerHTML = state.sales.slice(0, 10).map((s) => `
    <tr>
      <td>${s.invoiceNo}</td>
      <td>${s.date}</td>
      <td>${s.total.toFixed(2)} ${cur}</td>
      <td>${s.profit.toFixed(2)} ${cur}</td>
    </tr>
  `).join("") || `<tr><td colspan="4" style="text-align:center;color:var(--muted);">${t("noInvoice")}</td></tr>`;
}

function switchView(viewName, label) {
  currentView = viewName;
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === viewName));
  document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${viewName}`));
  document.getElementById("page-title").textContent = label || viewName;
}

function syncLangButton() {
  const btn = document.getElementById("lang-toggle");
  if (!btn) return;
  btn.textContent = getLang() === "fr" ? "العربية" : "Français";
}

function refreshAll() {
  applyDocumentLang();
  syncLangButton();
  const activeBtn = document.querySelector(`.nav-btn[data-view="${currentView}"]`);
  if (activeBtn) document.getElementById("page-title").textContent = activeBtn.textContent;
  renderDashboard();
  renderInventory(state, refreshAll);
  renderPOS(state);
  renderReports(state);
}

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.view, btn.textContent));
});

document.getElementById("lang-toggle")?.addEventListener("click", () => {
  const nextLang = getLang() === "fr" ? "ar" : "fr";
  setLang(nextLang);
  refreshAll();
});

document.getElementById("jump-add-product")?.addEventListener("click", () => {
  const btn = document.querySelector('.nav-btn[data-view="inventory"]');
  switchView("inventory", btn ? btn.textContent : t("navInventory"));
});

document.getElementById("quick-export-csv")?.addEventListener("click", () => {
  document.getElementById("export-products-csv")?.click();
});

const globalSearch = document.getElementById("global-search");

function runGlobalSearch(value) {
  const query = value || "";
  const invSearch = document.getElementById("inv-search");
  const posSearch = document.getElementById("pos-search");

  if (invSearch) invSearch.value = query;
  if (posSearch) posSearch.value = query;

  if (query.trim() && currentView !== "inventory" && currentView !== "pos") {
    const invBtn = document.querySelector('.nav-btn[data-view="inventory"]');
    switchView("inventory", invBtn ? invBtn.textContent : t("navInventory"));
  }

  renderInventory(state, refreshAll);
  renderPOS(state);
}

globalSearch?.addEventListener("input", (e) => {
  runGlobalSearch(e.target.value);
});

globalSearch?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    runGlobalSearch(e.target.value);
  }
});

window.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    globalSearch?.focus();
    globalSearch?.select();
  }
});

initInventory(state, refreshAll);
initInventoryTabs(refreshAll);
initPOS(state, refreshAll);
initReports(state);
refreshAll();
