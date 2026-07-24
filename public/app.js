const API = "/api";
const CART_STORAGE_KEY = "field-depot-cart-id";

let products = [];
let cart = null;

/* ---------------- helpers ---------------- */

function money(n) {
  return `$${Number(n).toFixed(2)}`;
}

function shortId(id) {
  return id ? id.toString().slice(-6).toUpperCase() : "------";
}

function showToast(message, isError = false) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.style.background = isError ? "#a8392c" : "#1c1b19";
  toast.classList.add("is-visible");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

async function api(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  const body = await res.json().catch(() => ({}));

  if (!res.ok || body.success === false) {
    throw new Error(body.message || `Request failed (${res.status})`);
  }

  return body.data;
}

/* ---------------- tabs ---------------- */

function setView(view) {
  document.querySelectorAll(".tab").forEach((t) =>
    t.classList.toggle("is-active", t.dataset.view === view)
  );
  document.querySelectorAll(".view").forEach((v) =>
    v.classList.toggle("is-active", v.id === `view-${view}`)
  );
}

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => setView(tab.dataset.view));
});

/* ---------------- API status ---------------- */

async function checkHealth() {
  const dot = document.getElementById("api-dot");
  const label = document.getElementById("api-label");
  try {
    await api("/health");
    dot.className = "status__dot is-online";
    label.textContent = "API online";
  } catch {
    dot.className = "status__dot is-offline";
    label.textContent = "API unreachable";
  }
}

/* ---------------- catalog ---------------- */

function stockStamp(stock) {
  if (stock <= 0) return `<span class="stamp stamp--out">Out of stock</span>`;
  if (stock <= 10) return `<span class="stamp stamp--low">Low stock</span>`;
  return `<span class="stamp stamp--in">In stock</span>`;
}

function renderCategoryFilter() {
  const select = document.getElementById("category-filter");
  const categories = [...new Set(products.map((p) => p.category))].sort();
  const current = select.value;
  select.innerHTML = `<option value="">All</option>` +
    categories.map((c) => `<option value="${c}">${c}</option>`).join("");
  select.value = current;
}

function renderCatalog() {
  const grid = document.getElementById("product-grid");
  const empty = document.getElementById("catalog-empty");
  const filter = document.getElementById("category-filter").value;

  const list = filter ? products.filter((p) => p.category === filter) : products;

  empty.hidden = list.length > 0;
  grid.innerHTML = list
    .map(
      (p) => `
    <article class="tag-card">
      <div class="tag-card__perf"></div>
      ${p.image ? `<img class="tag-card__img" src="${p.image}" alt="${p.name}" loading="lazy" />` : ""}
      <div class="tag-card__body">
        <div class="tag-card__top">
          <h3 class="tag-card__name">${p.name}</h3>
          <span class="tag-card__price">${money(p.price)}</span>
        </div>
        <p class="tag-card__desc">${p.description}</p>
        <div class="tag-card__meta">
          <span>SKU ${shortId(p._id)} · ${p.category}</span>
          ${stockStamp(p.stock)}
        </div>
        <button class="btn btn--primary tag-card__add" data-add="${p._id}" ${p.stock <= 0 ? "disabled" : ""}>
          ${p.stock <= 0 ? "Unavailable" : "Add to crate"}
        </button>
      </div>
    </article>
  `
    )
    .join("");

  grid.querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", () => addToCart(btn.dataset.add));
  });
}

async function loadProducts() {
  try {
    products = await api("/products");
    renderCategoryFilter();
    renderCatalog();
  } catch (err) {
    showToast(err.message, true);
  }
}

document.getElementById("category-filter").addEventListener("change", renderCatalog);

/* ---------------- cart ---------------- */

async function ensureCart() {
  const storedId = localStorage.getItem(CART_STORAGE_KEY);

  if (storedId) {
    try {
      cart = await api(`/carts/${storedId}`);
      return cart;
    } catch {
      localStorage.removeItem(CART_STORAGE_KEY);
    }
  }

  cart = await api("/carts", { method: "POST" });
  localStorage.setItem(CART_STORAGE_KEY, cart._id);
  return cart;
}

function updateCartCount() {
  const count = (cart?.items || []).reduce((sum, i) => sum + i.quantity, 0);
  document.getElementById("crate-count").textContent = count;
}

async function addToCart(productId) {
  try {
    if (!cart) await ensureCart();
    cart = await api(`/carts/${cart._id}/items`, {
      method: "POST",
      body: JSON.stringify({ productId, quantity: 1 }),
    });
    updateCartCount();
    renderCrate();
    showToast("Added to crate.");
  } catch (err) {
    showToast(err.message, true);
  }
}

async function changeQuantity(productId, delta) {
  const item = cart.items.find((i) => i.product._id === productId);
  if (!item) return;

  const newQty = item.quantity + delta;

  try {
    if (newQty <= 0) {
      cart = await api(`/carts/${cart._id}/items/${productId}`, { method: "DELETE" });
    } else {
      cart = await api(`/carts/${cart._id}/items`, {
        method: "POST",
        body: JSON.stringify({ productId, quantity: delta }),
      });
    }
    updateCartCount();
    renderCrate();
  } catch (err) {
    showToast(err.message, true);
  }
}

function renderCrate() {
  document.getElementById("cart-id-label").textContent = cart ? shortId(cart._id) : "—";

  const list = document.getElementById("crate-list");
  const empty = document.getElementById("crate-empty");
  const totalRow = document.getElementById("crate-total-row");

  const items = cart?.items || [];
  empty.hidden = items.length > 0;
  totalRow.hidden = items.length === 0;

  let total = 0;

  list.innerHTML = items
    .map((item) => {
      const p = item.product;
      if (!p) return "";
      const lineTotal = p.price * item.quantity;
      total += lineTotal;
      return `
      <div class="slip-row">
        ${p.image ? `<img class="slip-row__img" src="${p.image}" alt="${p.name}" />` : "<div></div>"}
        <div>
          <span class="slip-row__name">${p.name}</span>
          <span class="slip-row__sku">SKU ${shortId(p._id)} · ${money(p.price)} each</span>
        </div>
        <div class="qty-control">
          <button data-qty="-1" data-id="${p._id}" aria-label="Decrease quantity">−</button>
          <span>${item.quantity}</span>
          <button data-qty="1" data-id="${p._id}" aria-label="Increase quantity">+</button>
        </div>
        <span class="slip-row__price">${money(lineTotal)}</span>
        <button class="btn btn--ghost btn--small" data-remove="${p._id}">Remove</button>
      </div>
    `;
    })
    .join("");

  document.getElementById("crate-total").textContent = money(total);

  list.querySelectorAll("[data-qty]").forEach((btn) => {
    btn.addEventListener("click", () => changeQuantity(btn.dataset.id, Number(btn.dataset.qty)));
  });

  list.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        cart = await api(`/carts/${cart._id}/items/${btn.dataset.remove}`, { method: "DELETE" });
        updateCartCount();
        renderCrate();
      } catch (err) {
        showToast(err.message, true);
      }
    });
  });
}

document.getElementById("new-crate-btn").addEventListener("click", async () => {
  localStorage.removeItem(CART_STORAGE_KEY);
  cart = await api("/carts", { method: "POST" });
  localStorage.setItem(CART_STORAGE_KEY, cart._id);
  updateCartCount();
  renderCrate();
  showToast("Started a new crate.");
});

/* ---------------- intake (admin) ---------------- */

const intakeForm = document.getElementById("intake-form");
const intakeMsg = document.getElementById("intake-msg");

intakeForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(intakeForm);

  const payload = {
    name: formData.get("name").trim(),
    price: Number(formData.get("price")),
    stock: Number(formData.get("stock")) || 0,
    category: formData.get("category").trim(),
    image: formData.get("image").trim(),
    description: formData.get("description").trim(),
  };

  intakeMsg.textContent = "Saving…";
  intakeMsg.classList.remove("is-error");

  try {
    await api("/products", { method: "POST", body: JSON.stringify(payload) });
    intakeMsg.textContent = "Logged to catalog.";
    intakeForm.reset();
    await loadProducts();
    renderManageList();
  } catch (err) {
    intakeMsg.textContent = err.message;
    intakeMsg.classList.add("is-error");
  }
});

function renderManageList() {
  const body = document.getElementById("manage-list-body");

  if (products.length === 0) {
    body.innerHTML = `<p class="empty-state">No products yet.</p>`;
    return;
  }

  body.innerHTML = products
    .map(
      (p) => `
    <div class="manage-row">
      <span class="manage-row__name">${p.name}</span>
      <span class="manage-row__price">${money(p.price)}</span>
      <span class="manage-row__price">${p.stock} in stock</span>
      <button class="btn btn--danger btn--small" data-delete="${p._id}">Delete</button>
    </div>
  `
    )
    .join("");

  body.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await api(`/products/${btn.dataset.delete}`, { method: "DELETE" });
        showToast("Product deleted.");
        await loadProducts();
        renderManageList();
      } catch (err) {
        showToast(err.message, true);
      }
    });
  });
}

/* ---------------- init ---------------- */

(async function init() {
  await checkHealth();
  await loadProducts();
  await ensureCart();
  updateCartCount();
  renderCrate();
  renderManageList();
})();
