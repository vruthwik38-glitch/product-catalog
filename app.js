const CURRENCY_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
});

let activeCategory = 'All';
let activeSearch = '';
let activeSort = '';
let toastTimeout;

function formatCurrency(amount) {
  return CURRENCY_FORMATTER.format(amount);
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function renderProducts() {
  const grid = document.getElementById('product-grid');
  const normalizedSearch = activeSearch.trim().toLowerCase();
  let visibleProducts = products.filter((product) => {
    const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
    const matchesSearch = product.name.toLowerCase().includes(normalizedSearch);
    return matchesCategory && matchesSearch;
  });

  if (activeSort === 'price-ascending') visibleProducts = visibleProducts.slice().sort((a, b) => a.price - b.price);
  if (activeSort === 'price-descending') visibleProducts = visibleProducts.slice().sort((a, b) => b.price - a.price);

  document.getElementById('result-count').textContent = `${visibleProducts.length} ${visibleProducts.length === 1 ? 'product' : 'products'}`;
  if (visibleProducts.length === 0) {
    grid.innerHTML = `
      <div class="empty-results">
        <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
        <h3>No products found</h3>
        <p>Try a different search or category to find what you're looking for.</p>
      </div>`;
    return;
  }

  grid.innerHTML = visibleProducts.map((product) => `
    <article class="product-card">
      <div class="product-image-wrap">
        <img class="product-image" src="${product.image}" alt="${escapeHTML(product.name)}" loading="lazy">
        ${product.badge ? `<span class="product-tag">${escapeHTML(product.badge)}</span>` : ''}
      </div>
      <div class="product-info">
        <p class="product-category">${escapeHTML(product.category)}</p>
        <h3 title="${escapeHTML(product.name)}">${escapeHTML(product.name)}</h3>
        <p class="product-description">${escapeHTML(product.description)}</p>
        <div class="product-bottom">
          <span class="product-price">${formatCurrency(product.price)}</span>
          <button class="add-button" type="button" data-add-to-cart="${product.id}">
            <i class="fa-solid fa-plus" aria-hidden="true"></i> Add to cart
          </button>
        </div>
      </div>
    </article>`).join('');
}

function showToast(message) {
  const toast = document.getElementById('toast');
  document.getElementById('toast-message').textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove('show'), 2800);
}

function setOverlayState(overlay, isOpen) {
  overlay.classList.toggle('open', isOpen);
  overlay.setAttribute('aria-hidden', String(!isOpen));
  document.body.classList.toggle('no-scroll', isOpen || document.getElementById('cart-drawer').classList.contains('open') || document.getElementById('checkout-modal').classList.contains('open'));
}

function openCart() {
  document.getElementById('cart-drawer').classList.add('open');
  document.getElementById('cart-drawer').setAttribute('aria-hidden', 'false');
  setOverlayState(document.getElementById('drawer-overlay'), true);
  document.getElementById('close-cart').focus();
}

function closeCart() {
  document.getElementById('cart-drawer').classList.remove('open');
  document.getElementById('cart-drawer').setAttribute('aria-hidden', 'true');
  setOverlayState(document.getElementById('drawer-overlay'), false);
}

function openCheckout() {
  if (cart.length === 0) return;
  closeCart();
  renderCheckoutSummary();
  document.getElementById('checkout-review').hidden = false;
  document.getElementById('checkout-success').hidden = true;
  document.getElementById('checkout-modal').classList.add('open');
  document.getElementById('checkout-modal').setAttribute('aria-hidden', 'false');
  setOverlayState(document.getElementById('modal-overlay'), true);
  document.getElementById('close-checkout').focus();
}

function closeCheckout() {
  document.getElementById('checkout-modal').classList.remove('open');
  document.getElementById('checkout-modal').setAttribute('aria-hidden', 'true');
  setOverlayState(document.getElementById('modal-overlay'), false);
}

function confirmOrder() {
  if (cart.length === 0) return;
  cart = [];
  saveCart();
  renderCart();
  document.getElementById('checkout-review').hidden = true;
  document.getElementById('checkout-success').hidden = false;
  document.getElementById('done-checkout').focus();
}

function init() {
  renderProducts();
  renderCart();

  document.getElementById('product-grid').addEventListener('click', (event) => {
    const button = event.target.closest('[data-add-to-cart]');
    if (button) addToCart(button.dataset.addToCart);
  });

  document.getElementById('cart-items').addEventListener('click', (event) => {
    const button = event.target.closest('[data-cart-action]');
    if (!button) return;
    if (button.dataset.cartAction === 'increase') changeQuantity(button.dataset.id, 1);
    if (button.dataset.cartAction === 'decrease') changeQuantity(button.dataset.id, -1);
    if (button.dataset.cartAction === 'remove') removeItem(button.dataset.id);
  });

  document.getElementById('category-filters').addEventListener('click', (event) => {
    const button = event.target.closest('[data-category]');
    if (!button) return;
    activeCategory = button.dataset.category;
    document.querySelectorAll('.filter-chip').forEach((chip) => {
      const selected = chip === button;
      chip.classList.toggle('active', selected);
      chip.setAttribute('aria-pressed', String(selected));
    });
    renderProducts();
  });

  document.getElementById('search-input').addEventListener('input', (event) => {
    activeSearch = event.target.value;
    renderProducts();
  });

  document.getElementById('sort-select').addEventListener('change', (event) => {
    activeSort = event.target.value;
    renderProducts();
  });

  document.getElementById('cart-trigger').addEventListener('click', openCart);
  document.getElementById('close-cart').addEventListener('click', closeCart);
  document.getElementById('drawer-overlay').addEventListener('click', closeCart);
  document.getElementById('checkout-button').addEventListener('click', openCheckout);
  document.getElementById('close-checkout').addEventListener('click', closeCheckout);
  document.getElementById('modal-overlay').addEventListener('click', (event) => {
    if (event.target === event.currentTarget) closeCheckout();
  });
  document.getElementById('confirm-order').addEventListener('click', confirmOrder);
  document.getElementById('done-checkout').addEventListener('click', closeCheckout);
  document.getElementById('continue-shopping').addEventListener('click', closeCart);

  const menuToggle = document.getElementById('menu-toggle');
  const mainNav = document.getElementById('main-nav');
  menuToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    menuToggle.innerHTML = `<i class="fa-solid fa-${isOpen ? 'xmark' : 'bars'}" aria-hidden="true"></i>`;
  });
  mainNav.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      mainNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation menu');
      menuToggle.innerHTML = '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeCart();
      closeCheckout();
      mainNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
  });

  document.getElementById('current-year').textContent = String(new Date().getFullYear());
  const backToTop = document.getElementById('back-to-top');
  window.addEventListener('scroll', () => {
    backToTop.classList.toggle('visible', window.scrollY > 420);
  }, { passive: true });
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

document.addEventListener('DOMContentLoaded', init);
