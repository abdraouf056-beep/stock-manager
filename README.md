# StockPro — Gestion de Stock & Point de Vente (POS)

Application web front-end de gestion de stock et de point de vente développée en **HTML5, CSS3 et JavaScript (ES6 Modules)**, avec persistance locale via `localStorage` et prise en charge complète du **français (LTR)** et de **l'arabe (RTL)**.

---

## ✨ Fonctionnalités principales

* **Tableau de bord SaaS :** cartes KPI (valeur du stock, chiffre d'affaires, bénéfice, stock faible, ruptures), graphiques **SVG** (évolution et répartition des statuts) et liste d'alertes de réapprovisionnement.
* **Bilingue instantané (FR / AR) :** bascule en un clic entre le français et l'arabe avec mise à jour de `lang`, `dir` (`LTR` / `RTL`), de la devise et des formats de date sans perte de données.
* **Gestion complète de l'inventaire :** ajout, modification, suppression, réapprovisionnement rapide (`+ Stock`) et onglets de filtrage (`Tout le stock`, `En stock`, `Stock faible`, `Rupture`).
* **Catalogue prêt à l'emploi (`js/catalog.js`) :** bouton **Catalogue complet** pour charger les articles par défaut (filtres, lubrifiants, freinage, fluides) en évitant les doublons par `SKU`.
* **Recherche globale :** barre supérieure avec raccourci `Ctrl + K` / `Cmd + K`, navigation automatique vers **Stock** si nécessaire et synchronisation avec **POS**.
* **Point de vente (POS) & tickets :** panier interactif, contrôle des quantités disponibles, déduction automatique du stock, journalisation des mouvements et impression (`@media print`).
* **Rapports & sauvegardes :** export **CSV** (encodage UTF-8 BOM compatible Excel) pour le stock et les ventes, ainsi que sauvegarde **JSON**.

---

## 🗂️ Structure du projet

```text
stockpro/
├── index.html
├── README.md
├── css/
│   ├── tokens.css
│   ├── layout.css
│   └── components.css
└── js/
    ├── app.js
    ├── state.js
    ├── i18n.js
    ├── catalog.js
    ├── inventory.js
    ├── pos.js
    └── reports.js
```

---

## 🚀 Démarrage local

Les modules ES (`<script type="module">`) nécessitent un serveur local :

1. Ouvrez le dossier du projet dans **VS Code**.
2. Lancez **Live Server** (ou `npx serve` / `python -m http.server 5500`).
3. Ouvrez `http://127.0.0.1:5500/index.html`.

---

## 📝 Dernières mises à jour

* **Recherche globale corrigée :** liaison de `global-search` avec `inv-search` et `pos-search`, avec bascule automatique vers l'inventaire depuis les autres vues.
* **Sélecteur de langue RTL/LTR :** intégration de `js/i18n.js`, du bouton `العربية` / `Français` et de l'alignement adapté des tableaux et badges.
* **Chargement du catalogue :** liaison de `load-catalog-btn` à `STOCK_CATALOG` dans `js/inventory.js` avec enregistrement dans `movements`.
* **Refonte UI inventaire :** onglets de statut, badges `pill-ok` / `pill-low` / `pill-out` et mise en page responsive.

---

## ⚠️ Notes techniques

* Les données sont stockées côté navigateur (`stock_manager_v1_fr` pour l'état et `stockpro_lang` pour la langue) : pensez à exporter régulièrement un backup **JSON / CSV**.
* Assurez-vous que `js/catalog.js` exporte bien `STOCK_CATALOG` avant de publier le dépôt sur GitHub.
