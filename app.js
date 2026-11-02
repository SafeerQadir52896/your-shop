/* =========================================================
   Mconsty Shop - app.js
   Step 1: the product list   Step 2: show products
   Step 3: search/filter/sort Step 4: the shopping cart
   ========================================================= */


/* ---------- STEP 1: Sample products ---------- */
const products = [
  { id: 1, name: "Classic White Sneakers", category: "Shoes", price: 500, rating: 4.5, reviews: 128, image: "images/shoes.jpg", color: "#e0e7ff" },
  { id: 2, name: "Running Shoes", category: "Shoes", price: 550, rating: 4.7, reviews: 214, emoji: "🥾", color: "#fee2e2" },
  { id: 3, name: "Cotton T-Shirt", category: "Clothing", price: 600, rating: 4.2, reviews: 342, image: "images/shirt.jpg", color: "#dcfce7" },
  { id: 4, name: "Denim Jacket", category: "Clothing", price: 450, rating: 4.6, reviews: 95, emoji: "🧥", color: "#dbeafe" },
  { id: 5, name: "Summer Dress", category: "Clothing", price: 445, rating: 4.4, reviews: 76, emoji: "👗", color: "#fce7f3" },
  { id: 6, name: "Wireless Headphones", category: "Electronics", price: 890, rating: 4.8, reviews: 530, emoji: "🎧", color: "#ede9fe" },
  { id: 7, name: "Smart Watch", category: "Electronics", price: 1299, rating: 4.3, reviews: 187, emoji: "⌚", color: "#e0f2fe" },
  { id: 8, name: "Bluetooth Speaker", category: "Electronics", price: 344, rating: 4.1, reviews: 260, emoji: "🔊", color: "#fef9c3" },
  { id: 9, name: "Leather Backpack", category: "Accessories", price: 560, rating: 4.6, reviews: 143, emoji: "🎒", color: "#ffedd5" },
  { id: 10, name: "Sunglasses", category: "Accessories", price: 240, rating: 4.0, reviews: 89, emoji: "🕶️", color: "#f3f4f6" },
  { id: 11, name: "Ceramic Coffee Mug", category: "Home", price: 120, rating: 4.9, reviews: 410, emoji: "☕", color: "#fef3c7" },
  { id: 12, name: "Scented Candle", category: "Home", price: 150, rating: 4.5, reviews: 198, emoji: "🕯️", color: "#fae8ff" }
];



/* ---------- Grab the page elements we need ---------- */
const productsEl = document.getElementById("products");
const categoriesEl = document.getElementById("categories");
const searchEl = document.getElementById("search");
const sortEl = document.getElementById("sort");
const resultInfoEl = document.getElementById("resultInfo");
const cartEl = document.getElementById("cart");
const overlayEl = document.getElementById("overlay");
const cartItemsEl = document.getElementById("cartItems");
const cartCountEl = document.getElementById("cartCount");
const cartTotalEl = document.getElementById("cartTotal");


/* Things the shop remembers while you use it */
let selectedCategory = "All";
let cart = loadCart();   // looks like { productId: quantity }

/* ---------- Small helper functions ---------- */
function money(n) { return "Rs. " + n.toLocaleString("en-PK"); }

function stars(rating) {
  const full = Math.round(rating);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function pictureHTML(p) {
  return p.image ? `<img src="${p.image}" alt="${p.name}">` : p.emoji;
}

/* ---------- STEP 2 + 3: Show products (with filter, search, sort) ---------- */
function getVisibleProducts() {
  const text = searchEl.value.trim().toLowerCase();

  // 1) keep only products matching the category and the search text
  let list = products.filter(p =>
    (selectedCategory === "All" || p.category === selectedCategory) &&
    (p.name.toLowerCase().includes(text) || p.category.toLowerCase().includes(text))
  );

  // 2) sort the list
  switch (sortEl.value) {
    case "low":    list.sort((a, b) => a.price - b.price); break;
    case "high":   list.sort((a, b) => b.price - a.price); break;
    case "rating": list.sort((a, b) => b.rating - a.rating); break;
    case "name":   list.sort((a, b) => a.name.localeCompare(b.name)); break;
  }
  return list;
}

function renderProducts() {
  const list = getVisibleProducts();
  resultInfoEl.textContent = `Showing ${list.length} product${list.length === 1 ? "" : "s"}`;

  if (list.length === 0) {
    productsEl.innerHTML = `<p class="empty">No products found. Try a different search.</p>`;
    return;
  }

  productsEl.innerHTML = list.map(p => `
    <article class="card">
      <div class="card-img" style="background:${p.color}">${pictureHTML(p)}</div>
      <div class="card-body">
        <span class="card-cat">${p.category}</span>
        <h3 class="card-name">${p.name}</h3>
        <div class="stars">${stars(p.rating)} <small>${p.rating} (${p.reviews})</small></div>
        <div class="card-foot">
          <span class="price">${money(p.price)}</span>
          <button class="add-btn" data-add="${p.id}">Add to Cart</button>
        </div>
      </div>
    </article>`).join("");
}

function renderCategories() {
  const names = ["All", ...new Set(products.map(p => p.category))];
  categoriesEl.innerHTML = names.map(c =>
    `<button class="cat-btn ${c === selectedCategory ? "active" : ""}" data-cat="${c}">${c}</button>`
  ).join("");
}

/* ---------- STEP 4: The shopping cart ---------- */
function loadCart() {
  try { return JSON.parse(localStorage.getItem("myShopCart")) || {}; }
  catch (e) { return {}; }
}

function saveCart() {
  try { localStorage.setItem("myShopCart", JSON.stringify(cart)); } catch (e) {}
}

function addToCart(id)    { cart[id] = (cart[id] || 0) + 1; updateCart(); }
function changeQty(id, d) { cart[id] = (cart[id] || 0) + d; if (cart[id] <= 0) delete cart[id]; updateCart(); }
function removeItem(id)   { delete cart[id]; updateCart(); }

function updateCart() {
  saveCart();
  let count = 0, total = 0;

  const rows = Object.keys(cart).map(id => {
    const p = products.find(item => item.id === Number(id));
    const qty = cart[id];
    count += qty;
    total += p.price * qty;
    return `
      <div class="cart-item">
        <div class="cart-thumb" style="background:${p.color}">${pictureHTML(p)}</div>
        <div class="cart-info">
          <strong>${p.name}</strong>
          <span>${money(p.price)} each</span>
          <div class="qty">
            <button data-minus="${p.id}" aria-label="Decrease">−</button>
            <span>${qty}</span>
            <button data-plus="${p.id}" aria-label="Increase">+</button>
          </div>
        </div>
        <div>
          <strong>${money(p.price * qty)}</strong><br>
          <button class="remove" data-remove="${p.id}">Remove</button>
        </div>
      </div>`;
  });

  cartItemsEl.innerHTML = rows.length ? rows.join("") : `<p class="cart-empty">Your cart is empty 🛒</p>`;
  cartCountEl.textContent = count;
  cartTotalEl.textContent = money(total);
}

function openCart()  { cartEl.classList.add("open");    overlayEl.classList.add("show"); }
function closeCart() { cartEl.classList.remove("open"); overlayEl.classList.remove("show"); }

/* ---------- Listen for clicks and typing ---------- */
searchEl.addEventListener("input", renderProducts);
sortEl.addEventListener("change", renderProducts);

categoriesEl.addEventListener("click", e => {
  const btn = e.target.closest("[data-cat]");
  if (!btn) return;
  selectedCategory = btn.dataset.cat;
  renderCategories();
  renderProducts();
});

productsEl.addEventListener("click", e => {
  const btn = e.target.closest("[data-add]");
  if (btn) { addToCart(Number(btn.dataset.add)); openCart(); }
});

cartItemsEl.addEventListener("click", e => {
  const t = e.target;
  if (t.dataset.plus)   changeQty(Number(t.dataset.plus), 1);
  if (t.dataset.minus)  changeQty(Number(t.dataset.minus), -1);
  if (t.dataset.remove) removeItem(Number(t.dataset.remove));
});

document.getElementById("cartBtn").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
overlayEl.addEventListener("click", closeCart);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeCart(); });

document.getElementById("checkout").addEventListener("click", () => {
  alert("Checkout is not available yet. Payments will be added later.");
});

/* ---------- Start the shop ---------- */
renderCategories();
renderProducts();
updateCart();
