/**
 * Baklawa Bites demo cart (client-side only).
 * - Add to cart from packages
 * - Cart drawer with quantity controls
 * - Demo checkout clears cart and shows confirmation
 * - Persists cart in localStorage
 */

const PRODUCTS = [
  {
    id: "bb12",
    name: "Baklawa Bites — 12 Pack",
    price: 13.99,
    image: "assets/img/bites_tray.png",
    note: "Perfect sampler box"
  },
  {
    id: "bb24",
    name: "Baklawa Bites — 24 Pack",
    price: 24.99,
    image: "assets/img/pan_diamonds.png",
    note: "Best for sharing"
  },
  {
    id: "bb48",
    name: "Baklawa Bites — 48 Pack",
    price: 44.99,
    image: "assets/img/closeup_grid.png",
    note: "Party / gifting box"
  }
];

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const CART_KEY = "baklawa_bites_cart_v1";

function money(n){
  return n.toLocaleString(undefined, { style: "currency", currency: "USD" });
}

function loadCart(){
  try{
    const raw = localStorage.getItem(CART_KEY);
    if(!raw) return {};
    const obj = JSON.parse(raw);
    return obj && typeof obj === "object" ? obj : {};
  }catch{
    return {};
  }
}

function saveCart(cart){
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

let cart = loadCart(); // { [id]: qty }

function cartCount(){
  return Object.values(cart).reduce((a,b)=>a+b,0);
}

function cartSubtotal(){
  let subtotal = 0;
  for(const [id, qty] of Object.entries(cart)){
    const p = PRODUCTS.find(x => x.id === id);
    if(p) subtotal += p.price * qty;
  }
  return subtotal;
}

function shippingFor(subtotal){
  // Demo shipping logic: free over $35, otherwise $4.99
  if(subtotal === 0) return 0;
  return subtotal >= 35 ? 0 : 4.99;
}

function renderBadge(){
  $("#cartCount").textContent = String(cartCount());
}

function openCart(){
  document.body.classList.add("cartOpen");
  $("#cartDrawer").setAttribute("aria-hidden","false");
}

function closeCart(){
  document.body.classList.remove("cartOpen");
  $("#cartDrawer").setAttribute("aria-hidden","true");
}

function setQty(id, qty){
  const q = Math.max(0, Math.floor(qty || 0));
  if(q === 0) delete cart[id];
  else cart[id] = q;
  saveCart(cart);
  renderAll();
}

function addToCart(id, qty=1){
  const current = cart[id] || 0;
  setQty(id, current + qty);
  openCart();
}

function renderCartItems(){
  const wrap = $("#cartItems");
  wrap.innerHTML = "";

  const entries = Object.entries(cart);
  if(entries.length === 0){
    wrap.innerHTML = `<div class="panel" style="box-shadow:none;background:rgba(255,255,255,.55)">
      <h3 style="margin:0 0 6px">Your cart is empty</h3>
      <p style="margin:0">Add a package to get started.</p>
    </div>`;
    return;
  }

  for(const [id, qty] of entries){
    const p = PRODUCTS.find(x => x.id === id);
    if(!p) continue;

    const item = document.createElement("div");
    item.className = "cartItem";
    item.innerHTML = `
      <img src="${p.image}" alt="${p.name}">
      <div>
        <h4>${p.name}</h4>
        <div class="meta">${p.note} • ${money(p.price)} each</div>
      </div>
      <div class="cartControls">
        <div class="row">
          <button type="button" aria-label="Decrease quantity">−</button>
          <div style="min-width:24px;text-align:center;font-weight:750">${qty}</div>
          <button type="button" aria-label="Increase quantity">+</button>
        </div>
        <div class="meta">${money(p.price * qty)}</div>
        <button type="button" class="remove">Remove</button>
      </div>
    `;

    const [minusBtn, plusBtn] = item.querySelectorAll("button");
    const removeBtn = item.querySelector(".remove");

    minusBtn.addEventListener("click", () => setQty(id, qty - 1));
    plusBtn.addEventListener("click", () => setQty(id, qty + 1));
    removeBtn.addEventListener("click", () => setQty(id, 0));

    wrap.appendChild(item);
  }
}

function renderTotals(){
  const subtotal = cartSubtotal();
  const ship = shippingFor(subtotal);
  const tax = subtotal * 0.0; // demo: set to 0, or change to 0.07 etc.
  const grand = subtotal + ship + tax;

  $("#subtotal").textContent = money(subtotal);
  $("#shipping").textContent = ship === 0 && subtotal > 0 ? "Free" : money(ship);
  $("#tax").textContent = money(tax);
  $("#grand").textContent = money(grand);

  // Disable checkout if empty
  $("#placeOrder").disabled = cartCount() === 0;
  $("#placeOrder").style.opacity = $("#placeOrder").disabled ? ".6" : "1";
  $("#placeOrder").style.cursor = $("#placeOrder").disabled ? "not-allowed" : "pointer";
}

function renderProductQty(){
  $$(".qty").forEach(qtyWrap => {
    const id = qtyWrap.getAttribute("data-id");
    const span = qtyWrap.querySelector("span");
    const value = cart[id] || 0;
    span.textContent = String(value);
  });
}

function renderAll(){
  renderBadge();
  renderCartItems();
  renderTotals();
  renderProductQty();
}

// Wire up controls on product cards
$$("[data-add]").forEach(btn => {
  btn.addEventListener("click", () => {
    const id = btn.getAttribute("data-add");
    addToCart(id, 1);
  });
});

$$(".qty").forEach(wrap => {
  const id = wrap.getAttribute("data-id");
  const [minus, plus] = wrap.querySelectorAll("button");
  minus.addEventListener("click", () => setQty(id, (cart[id]||0) - 1));
  plus.addEventListener("click", () => setQty(id, (cart[id]||0) + 1));
});

// Cart drawer open/close
$("#openCart").addEventListener("click", openCart);
$("#closeCart").addEventListener("click", closeCart);
$("#backdrop").addEventListener("click", closeCart);

// Keyboard: ESC closes cart
document.addEventListener("keydown", (e) => {
  if(e.key === "Escape") closeCart();
});

// Demo checkout
$("#checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if(cartCount() === 0) return;

  const name = $("#fullName").value.trim() || "friend";
  const orderTotal = $("#grand").textContent;

  // "Process" order (demo)
  cart = {};
  saveCart(cart);
  renderAll();

  // Confirmation UI
  const wrap = $("#cartItems");
  wrap.innerHTML = `
    <div class="panel" style="background:rgba(255,255,255,.72)">
      <h3 style="margin:0 0 6px">Order placed (demo) ✅</h3>
      <p style="margin:0 0 10px">Thanks, <strong>${escapeHtml(name)}</strong>! Your checkout is functional for a demo site (no real payment processing).</p>
      <p style="margin:0;color:rgba(31,31,31,.75)">Total: <strong>${orderTotal}</strong></p>
    </div>
  `;
  $("#checkoutForm").reset();
});

function escapeHtml(str){
  return str.replace(/[&<>"']/g, (m)=>({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    "\"":"&quot;",
    "'":"&#039;"
  }[m]));
}

// Initial render
renderAll();
