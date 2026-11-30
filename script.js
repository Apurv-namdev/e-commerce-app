
 // ShopEase demo store: catalogue and cart are generated from JavaScript data.

const products = [
  {id:1,name:'Everyday Tote',price:499,category:'Accessories',emoji:'👜',color:'#f3e8d6',tag:'Bestseller'},
  {id:2,name:'Ceramic Mug',price:299,category:'Home',emoji:'☕',color:'#e9e2f1',tag:'Popular'},
  {id:3,name:'Desk Plant',price:349,category:'Home',emoji:'🪴',color:'#e2eee0',tag:'Fresh pick'},
  {id:4,name:'Soft Notebook',price:199,category:'Stationery',emoji:'📓',color:'#e5eaf4',tag:''},
  {id:5,name:'Wireless Buds',price:1299,category:'Tech',emoji:'🎧',color:'#e9e8e3',tag:'Bestseller'},
  {id:6,name:'Scented Candle',price:399,category:'Home',emoji:'🕯️',color:'#f5e4df',tag:''},
  {id:7,name:'Classic Bottle',price:599,category:'Accessories',emoji:'🧴',color:'#dcebf0',tag:'New'},
  {id:8,name:'Pocket Journal',price:249,category:'Stationery',emoji:'✏️',color:'#f0eadb',tag:''}
];

const DELIVERY_FEE = 40;
const FREE_DELIVERY_AT = 500;

const money = value =>
  value.toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  });

let cart = JSON.parse(localStorage.getItem('shopease-cart') || '{}');
let selectedCategory = 'All';

const productGrid = document.getElementById('productGrid');
const categoryFilters = document.getElementById('categoryFilters');
const searchInput = document.getElementById('searchInput');
const cartDrawer = document.getElementById('cartDrawer');
const overlay = document.getElementById('overlay');
const cartItems = document.getElementById('cartItems');
const cartSummary = document.getElementById('cartSummary');
const checkoutDialog = document.getElementById('checkoutDialog');
const checkoutContent = document.getElementById('checkoutContent');
const toast = document.getElementById('toast');

// Render category buttons
function renderFilters() {
  const categories = ['All', ...new Set(products.map(p => p.category))];

  categoryFilters.innerHTML = categories.map(c =>
    `<button class="filter-btn ${selectedCategory === c ? 'active' : ''}"
    data-category="${c}">${c}</button>`
  ).join('');
}

// Render products
function renderProducts() {
  const term = searchInput.value.trim().toLowerCase();

  const visible = products.filter(p =>
    (selectedCategory === 'All' || p.category === selectedCategory) &&
    p.name.toLowerCase().includes(term)
  );

  productGrid.innerHTML = visible.length
    ? visible.map(p => `
      <article class="product-card">
        <div class="product-visual" style="--visual:${p.color}">
          ${p.tag ? `<span class="product-tag">${p.tag}</span>` : ''}
          <span>${p.emoji}</span>
        </div>

        <div class="product-info">
          <span class="product-category">${p.category}</span>
          <h3>${p.name}</h3>

          <div class="product-bottom">
            <span class="price">${money(p.price)}</span>
            <button class="add-btn" data-add="${p.id}"
              aria-label="Add ${p.name} to cart">+</button>
          </div>
        </div>
      </article>
    `).join('')
    : `<div class="empty-products">No products found. Try another search.</div>`;
}

// Get products currently in cart
function getCartProducts() {
  return Object.entries(cart)
    .map(([id, qty]) => ({
      product: products.find(p => p.id === Number(id)),
      qty
    }))
    .filter(x => x.product && x.qty > 0);
}

// Calculate totals
function getTotals() {
  const subtotal = getCartProducts().reduce(
    (sum, item) => sum + item.product.price * item.qty,
    0
  );

  const delivery =
    subtotal === 0 || subtotal >= FREE_DELIVERY_AT
      ? 0
      : DELIVERY_FEE;

  return {
    subtotal,
    delivery,
    total: subtotal + delivery
  };
}

// Save cart to localStorage
function saveCart() {
  localStorage.setItem('shopease-cart', JSON.stringify(cart));
  renderCart();
}

// Add product
function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  showToast('Added to your bag!');
}

// Change quantity
function changeQuantity(id, delta) {
  cart[id] = (cart[id] || 0) + delta;

  if (cart[id] <= 0) {
    delete cart[id];
  }

  saveCart();
}

// Remove product
function removeItem(id) {
  delete cart[id];
  saveCart();
  showToast('Item removed');
}

// Render cart
function renderCart() {
  const items = getCartProducts();

  document.getElementById('cartCount').textContent =
    items.reduce((sum, x) => sum + x.qty, 0);

  if (!items.length) {
    cartItems.innerHTML = `
      <div class="empty-cart">
        <div class="empty-emoji">🛍️</div>
        <h3>Your bag is empty</h3>
        <p>Find something lovely to add!</p>
      </div>
    `;

    cartSummary.innerHTML = '';
    return;
  }

  cartItems.innerHTML = items.map(({ product: p, qty }) => `
    <div class="cart-item">
      <div class="cart-item-visual" style="--visual:${p.color}">
        ${p.emoji}
      </div>

      <div>
        <h3>${p.name}</h3>
        <span class="price">${money(p.price)}</span>

        <div class="quantity-control">
          <button data-qty="${p.id}" data-delta="-1"
            aria-label="Decrease">−</button>

          <span>${qty}</span>

          <button data-qty="${p.id}" data-delta="1"
            aria-label="Increase">+</button>
        </div>
      </div>

      <button class="remove-btn" data-remove="${p.id}">
        Remove
      </button>
    </div>
  `).join('');

  const t = getTotals();

  cartSummary.innerHTML = `
    <div class="summary-row">
      <span>Subtotal</span>
      <strong>${money(t.subtotal)}</strong>
    </div>

    <div class="summary-row">
      <span>Delivery ${t.delivery === 0 && t.subtotal > 0 ? '(Free)' : ''}</span>
      <strong>${t.delivery === 0 ? 'FREE' : money(t.delivery)}</strong>
    </div>

    ${t.subtotal > 0 && t.subtotal < FREE_DELIVERY_AT
      ? `<div class="summary-row">
          <span>Spend ${money(FREE_DELIVERY_AT - t.subtotal)} more for free delivery</span>
        </div>`
      : ''
    }

    <div class="summary-row total">
      <span>Total</span>
      <strong>${money(t.total)}</strong>
    </div>

    <button class="primary-btn checkout-btn" id="checkoutBtn">
      Checkout preview →
    </button>
  `;
}

// Open cart drawer
function openCart() {
  cartDrawer.classList.add('open');
  overlay.classList.add('open');
  cartDrawer.setAttribute('aria-hidden', 'false');
}

// Close cart drawer
function closeCart() {
  cartDrawer.classList.remove('open');
  overlay.classList.remove('open');
  cartDrawer.setAttribute('aria-hidden', 'true');
}

// Checkout preview
function openCheckout() {
  const items = getCartProducts();

  if (!items.length) return;

  const t = getTotals();

  checkoutContent.innerHTML = `
    <div class="checkout-list">
      ${items.map(({ product, qty }) => `
        <div class="checkout-line">
          <span>${product.emoji} ${product.name} × ${qty}</span>
          <strong>${money(product.price * qty)}</strong>
        </div>
      `).join('')}

      <div class="checkout-line">
        <span>Subtotal</span>
        <strong>${money(t.subtotal)}</strong>
      </div>

      <div class="checkout-line">
        <span>Delivery</span>
        <strong>${t.delivery === 0 ? 'FREE' : money(t.delivery)}</strong>
      </div>

      <div class="checkout-line">
        <strong>Grand total</strong>
        <strong>${money(t.total)}</strong>
      </div>
    </div>
  `;

  checkoutDialog.showModal();
}

// Show toast message
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');

  setTimeout(() => toast.classList.remove('show'), 2000);
}

// Category filtering
categoryFilters.addEventListener('click', e => {
  const btn = e.target.closest('[data-category]');

  if (!btn) return;

  selectedCategory = btn.dataset.category;
  renderFilters();
  renderProducts();
});

// Search
searchInput.addEventListener('input', renderProducts);

// Add to cart
productGrid.addEventListener('click', e => {
  const btn = e.target.closest('[data-add]');

  if (btn) {
    addToCart(Number(btn.dataset.add));
  }
});

// Quantity change and remove
cartItems.addEventListener('click', e => {
  const q = e.target.closest('[data-qty]');
  const r = e.target.closest('[data-remove]');

  if (q) {
    changeQuantity(
      Number(q.dataset.qty),
      Number(q.dataset.delta)
    );
  }

  if (r) {
    removeItem(Number(r.dataset.remove));
  }
});

// Cart open and close
document.getElementById('cartToggle')
  .addEventListener('click', openCart);

document.getElementById('closeCart')
  .addEventListener('click', closeCart);

overlay.addEventListener('click', closeCart);

// Checkout
cartSummary.addEventListener('click', e => {
  if (e.target.closest('#checkoutBtn')) {
    openCheckout();
  }
});

document.getElementById('closeDialog')
  .addEventListener('click', () => checkoutDialog.close());

// Complete demo order
document.getElementById('finishDemo')
  .addEventListener('click', () => {
    checkoutDialog.close();
    cart = {};
    saveCart();
    closeCart();
    showToast('Demo order placed! Thank you 😊');
  });

// Click outside checkout dialog
checkoutDialog.addEventListener('click', e => {
  if (e.target === checkoutDialog) {
    checkoutDialog.close();
  }
});

// Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeCart();
  }
});

// Initial rendering
renderFilters();
renderProducts();
renderCart();
