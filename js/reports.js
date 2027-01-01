export function initReports(state) {
  document.getElementById("export-products-csv").addEventListener("click", () => {
    const headers = ["SKU", "Produit", "Catégorie", "Achat", "Vente", "Quantité"];
    const rows = state.products.map((p) => [p.sku, p.name, p.category, p.cost, p.price, p.qty]);
    downloadCSV("stock.csv", headers, rows);
  });

  document.getElementById("export-sales-csv").addEventListener("click", () => {
    const headers = ["Facture", "Date", "Total", "Bénéfice"];
    const rows = state.sales.map((s) => [s.invoiceNo, s.date, s.total, s.profit]);
    downloadCSV("ventes.csv", headers, rows);
  });

  document.getElementById("backup-json").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    triggerDownload(blob, "stockpro-sauvegarde.json");
  });
}

export function renderReports(state) {
  const tbody = document.getElementById("movements-body");
  tbody.innerHTML = state.movements.slice(0, 30).map((m) => `
    <tr>
      <td><span class="pill pill-ok">${m.type}</span></td>
      <td>${m.productName}</td>
      <td>${m.qty}</td>
      <td>${m.ref}</td>
      <td>${m.date}</td>
    </tr>
  `).join("") || `<tr><td colspan="5" style="text-align:center;color:var(--muted);">Aucun mouvement enregistré</td></tr>`;
}

function downloadCSV(filename, headers, rows) {
  const csv = [headers, ...rows]
    .map((r) => r.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(";"))
    .join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  triggerDownload(blob, filename);
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
