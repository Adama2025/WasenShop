/* ============================================================
   WASEN-SHOP — Script principal
   ============================================================ */

/* ⚙️ CONFIGURATION */
const WHATSAPP_NUMBER = "221781300258"; // format international sans +
const STORAGE_KEY = "wasen_shop_products";

/* ============================================================
   1. ÉCRAN DE CHARGEMENT — durée fixe + sécurités
   ============================================================ */
(function initLoader() {
  const loader = document.getElementById("loader");
  const progress = document.getElementById("loaderProgress");

  function closeLoader() {
    if (!loader) return;
    loader.classList.add("is-done");
    document.body.classList.remove("is-loading");
    document.querySelectorAll(".hero .reveal").forEach((el, i) => {
      setTimeout(() => el.classList.add("is-visible"), i * 120);
    });
    setTimeout(() => {
      if (loader.parentNode) loader.parentNode.removeChild(loader);
    }, 900);
  }

  if (!loader) return;

  // Sécurité : ferme le loader après 3s max quoi qu'il arrive
  const safety = setTimeout(closeLoader, 3000);

  // Durée fixe : 1,5 s
  const DURATION = 1500;
  const start = performance.now();

  function tick(now) {
    const pct = Math.min(100, ((now - start) / DURATION) * 100);
    if (progress) progress.style.width = pct + "%";
    if (pct < 100) {
      requestAnimationFrame(tick);
    } else {
      clearTimeout(safety);
      setTimeout(closeLoader, 250);
    }
  }
  requestAnimationFrame(tick);
})();

/* ============================================================
   2. NAVBAR (scroll + menu mobile)
   ============================================================ */
(function initNav() {
  const nav = document.getElementById("nav");
  const burger = document.getElementById("burger");
  const navLinks = document.getElementById("navLinks");
  if (!nav || !burger || !navLinks) return;

  window.addEventListener("scroll", () => {
    nav.classList.toggle("is-scrolled", window.scrollY > 40);
  });

  burger.addEventListener("click", () => {
    burger.classList.toggle("is-open");
    navLinks.classList.toggle("is-open");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      burger.classList.remove("is-open");
      navLinks.classList.remove("is-open");
    });
  });
})();

/* ============================================================
   3. CURSEUR PERSONNALISÉ
   ============================================================ */
(function initCursor() {
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!isFinePointer) return;

  const cursor = document.getElementById("cursor");
  const dot = document.getElementById("cursorDot");
  if (!cursor || !dot) return;

  document.body.classList.add("has-custom-cursor");

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let curX = mouseX;
  let curY = mouseY;

  cursor.style.left = curX + "px";
  cursor.style.top = curY + "px";
  dot.style.left = mouseX + "px";
  dot.style.top = mouseY + "px";

  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left = mouseX + "px";
    dot.style.top = mouseY + "px";
  });

  (function animate() {
    curX += (mouseX - curX) * 0.18;
    curY += (mouseY - curY) * 0.18;
    cursor.style.left = curX + "px";
    cursor.style.top = curY + "px";
    requestAnimationFrame(animate);
  })();

  document.addEventListener("mouseleave", () => {
    cursor.style.opacity = "0";
    dot.style.opacity = "0";
  });
  document.addEventListener("mouseenter", () => {
    cursor.style.opacity = "";
    dot.style.opacity = "";
  });
})();

/* ============================================================
   4. CHARGEMENT DES PRODUITS (localStorage → products.json)
   ============================================================ */
async function loadProducts() {
  // Priorité 1 : localStorage (mode admin local)
  const local = localStorage.getItem(STORAGE_KEY);
  if (local) {
    try {
      const data = JSON.parse(local);
      if (Array.isArray(data)) return data;
    } catch (e) {
      console.warn("localStorage corrompu, fallback JSON.");
    }
  }
  // Priorité 2 : fichier products.json
  try {
    const res = await fetch("products.json");
    if (res.ok) return await res.json();
  } catch (e) {
    console.warn("products.json introuvable.");
  }
  return [];
}

/* ============================================================
   5. AFFICHAGE DES PRODUITS + REDIRECTION WHATSAPP
   ============================================================ */
(async function renderProducts() {
  const grid = document.getElementById("productsGrid");
  if (!grid) return;

  const products = await loadProducts();
  const fmt = (n) => n.toLocaleString("fr-FR") + " FCFA";

  if (products.length === 0) {
    grid.innerHTML = `<p style="text-align:center;color:#8a8a90;grid-column:1/-1;padding:2rem;">
      Aucun produit disponible pour le moment.
    </p>`;
    return;
  }

  grid.innerHTML = products
    .filter((p) => p.available !== false)
    .map((p, i) => {
      const waMessage = encodeURIComponent(
        `Bonjour Wasen-Shop 👋, je suis intéressé(e) par le produit : "${p.name}" (${fmt(p.price)}). Est-il disponible ?`
      );
      const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${waMessage}`;
      const badgeClass = p.badgeType ? `product-card__badge--${p.badgeType}` : "";

      return `
        <article class="product-card reveal" style="transition-delay:${(i % 4) * 0.08}s">
          <div class="product-card__media">
            ${p.badge ? `<span class="product-card__badge ${badgeClass}">${p.badge}</span>` : ""}
            <img src="${p.image}" alt="${p.name}" loading="lazy"
                 onerror="this.src='https://placehold.co/400x500/16161a/c6ff3d?text=Image'" />
          </div>
          <div class="product-card__body">
            <span class="product-card__cat">${p.category}</span>
            <h3 class="product-card__name">${p.name}</h3>
            ${p.description ? `<p style="font-size:0.8rem;color:#8a8a90;line-height:1.4;">${p.description}</p>` : ""}
            <p class="product-card__price">
              ${fmt(p.price)}
              ${p.oldPrice ? `<s>${fmt(p.oldPrice)}</s>` : ""}
            </p>
            <a href="${waLink}" target="_blank" rel="noopener" class="product-card__btn">
              Commander 💬
            </a>
          </div>
        </article>
      `;
    })
    .join("");

  // Réattache le curseur aux cartes générées
  const cursor = document.getElementById("cursor");
  if (cursor) {
    grid.querySelectorAll(".product-card").forEach((el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add("is-active"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("is-active"));
    });
  }

  // Réattache l'observer pour les nouvelles cartes
  observeReveals();

  // Réattache le curseur aux liens nouvellement créés
  attachCursorHover();
})();

/* ============================================================
   6. REVEAL AU SCROLL
   ============================================================ */
function observeReveals() {
  const els = document.querySelectorAll(".reveal:not(.is-visible)");
  if (!("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
  );
  els.forEach((el) => observer.observe(el));
}

/* ============================================================
   7. ATTACHE LE CURSEUR AUX LIENS EXISTANTS
   ============================================================ */
function attachCursorHover() {
  const cursor = document.getElementById("cursor");
  if (!cursor) return;

  document.querySelectorAll("a, button, .product-card, .nav__link").forEach((el) => {
    if (el.dataset.cursorBound) return; // éviter les doublons
    el.dataset.cursorBound = "1";
    el.addEventListener("mouseenter", () => cursor.classList.add("is-active"));
    el.addEventListener("mouseleave", () => cursor.classList.remove("is-active"));
  });
}

/* ============================================================
   8. INITIALISATION
   ============================================================ */
(function init() {
  // Reveal sur tous les éléments statiques
  observeReveals();
  // Curseur sur liens statiques
  attachCursorHover();
})();

/* ============================================================
   9. ANNÉE DANS LE FOOTER
   ============================================================ */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();