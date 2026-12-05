/* ============================================================
   ADMIN — Gestion des produits (localStorage + export JSON)
   ============================================================ */

const STORAGE_KEY = "wasen_shop_products";

/* Élément DOM */
const form = document.getElementById("productForm");
const listEl = document.getElementById("list");
const countEl = document.getElementById("count");
const searchEl = document.getElementById("search");
const formTitle = document.getElementById("formTitle");

/* Champs */
const fields = {
  id: document.getElementById("productId"),
  name: document.getElementById("name"),
  category: document.getElementById("category"),
  price: document.getElementById("price"),
  oldPrice: document.getElementById("oldPrice"),
  image: document.getElementById("image"),
  description: document.getElementById("description"),
  badge: document.getElementById("badge"),
  badgeType: document.getElementById("badgeType"),
  available: document.getElementById("available"),
};

/* ---------- Chargement initial depuis products.json puis localStorage ---------- */
async function loadInitial() {
  const local = localStorage.getItem(STORAGE_KEY);
  if (local) return JSON.parse(local);

  try {
    const res = await fetch("products.json");
    if (res.ok) {
      const data = await res.json();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return data;
    }
  } catch (e) {
    console.warn("products.json introuvable — démarrage avec une liste vide.");
  }
  return [];
}

/* ---------- Sauvegarde ---------- */
function saveAll(products) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  render(products);
}

/* ---------- Rendu de la liste ---------- */
let products = [];

function render(filter = "") {
  const q = filter.toLowerCase().trim();
  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
  );

  countEl.textContent = products.length;

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="empty">Aucun produit. Ajoutez-en un à gauche 👈</div>`;
    return;
  }

  const fmt = (n) => n.toLocaleString("fr-FR") + " FCFA";

  listEl.innerHTML = filtered
    .map(
      (p) => `
    <div class="card">
      <img src="${p.image}" alt="${p.name}" onerror="this.src='https://placehold.co/400x500/16161a/c6ff3d?text=Image'" />
      <div class="card__body">
        <span class="card__cat">${p.category}</span>
        <h3 class="card__name">${p.name}</h3>
        <p class="card__price">${fmt(p.price)} ${p.oldPrice ? `<s>${fmt(p.oldPrice)}</s>` : ""}</p>
        ${p.description ? `<p class="card__desc">${p.description}</p>` : ""}
        <div class="card__actions">
          <button class="card__edit" data-edit="${p.id}">✏️ Modifier</button>
          <button class="card__del" data-del="${p.id}">🗑 Supprimer</button>
        </div>
      </div>
    </div>`
    )
    .join("");

  /* Attache les boutons */
  listEl.querySelectorAll("[data-edit]").forEach((btn) =>
    btn.addEventListener("click", () => editProduct(Number(btn.dataset.edit)))
  );
  listEl.querySelectorAll("[data-del]").forEach((btn) =>
    btn.addEventListener("click", () => deleteProduct(Number(btn.dataset.del)))
  );
}

/* ---------- Formulaire : soumission ---------- */
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const product = {
    id: fields.id.value ? Number(fields.id.value) : Date.now(),
    name: fields.name.value.trim(),
    category: fields.category.value.trim(),
    price: Number(fields.price.value),
    oldPrice: fields.oldPrice.value ? Number(fields.oldPrice.value) : null,
    image: fields.image.value.trim(),
    description: fields.description.value.trim(),
    badge: fields.badge.value.trim(),
    badgeType: fields.badgeType.value,
    available: fields.available.checked,
  };

  const idx = products.findIndex((p) => p.id === product.id);
  if (idx >= 0) {
    products[idx] = product; // édition
  } else {
    products.push(product); // ajout
  }

  saveAll(products);
  resetForm();
});

/* ---------- Édition ---------- */
function editProduct(id) {
  const p = products.find((x) => x.id === id);
  if (!p) return;

  fields.id.value = p.id;
  fields.name.value = p.name;
  fields.category.value = p.category;
  fields.price.value = p.price;
  fields.oldPrice.value = p.oldPrice || "";
  fields.image.value = p.image;
  fields.description.value = p.description || "";
  fields.badge.value = p.badge || "";
  fields.badgeType.value = p.badgeType || "";
  fields.available.checked = p.available !== false;

  formTitle.textContent = "✏️ Modifier le produit";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ---------- Suppression ---------- */
function deleteProduct(id) {
  if (!confirm("Supprimer ce produit ?")) return;
  products = products.filter((p) => p.id !== id);
  saveAll(products);
}

/* ---------- Reset ---------- */
function resetForm() {
  form.reset();
  fields.id.value = "";
  fields.available.checked = true;
  formTitle.textContent = "➕ Ajouter un produit";
}

document.getElementById("resetBtn").addEventListener("click", resetForm);

/* ---------- Recherche ---------- */
searchEl.addEventListener("input", (e) => render(e.target.value));

/* ---------- Export JSON ---------- */
document.getElementById("exportBtn").addEventListener("click", () => {
  const data = JSON.stringify(products, null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "products.json";
  a.click();
  URL.revokeObjectURL(url);
  alert(
    "✅ Fichier products.json téléchargé.\n\nPlace-le dans le dossier du site pour que les changements soient visibles en ligne."
  );
});

/* ---------- Init ---------- */
loadInitial().then((data) => {
  products = data;
  render();
});