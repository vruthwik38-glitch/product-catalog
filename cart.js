const CART_STORAGE_KEY = 'techmart-cart-v1';
const DELIVERY_FEE = 99;
const FREE_DELIVERY_THRESHOLD = 5000;

let cart = loadCart();

function loadCart() {
  try {
    const storedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
    if (!Array.isArray(storedCart)) return [];

    return storedCart.reduce((validItems, item) => {
      const product = products.find((entry) => entry.id === item.id);
      const quantity = Number(item.quantity);
      if (product && Number.isInteger(quantity) && quantity > 0) {
        validItems.push({ id: product.id, quantity });
      }
      return validItems;
    }, []);
  } catch (error) {
    console.error('Unable to read the saved TECHMART cart:', error);
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    console.error('Unable to save the TECHMART cart:', error);
    showToast('Cart could not be saved in this browser.');
  }
}

function addToCart(id) {
  const product = products.find((item) => item.id === id);
  if (!product) {
    showToast('That product is no longer available.');
    return;
  }

  const item = cart.find((entry) => entry.id === id);
  if (item) item.quantity += 1;
  else cart.push({ id, quantity: 1 });
  saveCart();
  renderCart();
  showToast(`${product.name} added to your cart.`);
}

function changeQuantity(id, delta) {
  const item = cart.find((entry) => entry.id === id);
  if (!item || !Number.isInteger(delta)) return;

  item.quantity += delta;
  if (item.quantity <= 0) cart = cart.filter((entry) => entry.id !== id);
  saveCart();
  renderCart();
}

function removeItem(id) {
  cart = cart.filter((item) => item.id !== id);
  saveCart();
  renderCart();
  showToast('Item removed from your cart.');
}

function calculateTotals() {
  const subtotal = cart.reduce((total, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return product ? total + product.price * item.quantity : total;
  }, 0);
  const quantity = cart.reduce((total, item) => total + item.quantity, 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  return { subtotal, quantity, delivery, total: subtotal + delivery };
}

function renderCart() {
  const cartItems = document.getElementById('cart-items');
  const itemCount = document.getElementById('cart-count');
  const drawerCount = document.getElementById('drawer-count');
  const totals = calculateTotals();

  itemCount.textContent = totals.quantity > 99 ? '99+' : String(totals.quantity);
  drawerCount.textContent = `(${totals.quantity} ${totals.quantity === 1 ? 'item' : 'items'})`;
  document.getElementById('cart-subtotal').textContent = formatCurrency(totals.subtotal);
  document.getElementById('cart-delivery').textContent = totals.delivery === 0 ? 'FREE' : formatCurrency(totals.delivery);
  document.getElementById('cart-total').textContent = formatCurrency(totals.total);
  document.getElementById('delivery-note').textContent = totals.subtotal > 0 && totals.subtotal < FREE_DELIVERY_THRESHOLD
    ? `Add ${formatCurrency(FREE_DELIVERY_THRESHOLD - totals.subtotal)} more for free delivery.`
    : totals.subtotal >= FREE_DELIVERY_THRESHOLD ? 'You unlocked free delivery!' : 'Free delivery on orders above ₹5,000.';
  document.getElementById('checkout-button').disabled = cart.length === 0;

  if (cart.length === 0) {
    cartItems.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-illustration" aria-hidden="true"><i class="fa-solid fa-bag-shopping"></i></div>
        <h3>Your cart is waiting</h3>
        <p>Looks like you haven't added anything yet. Find something you'll love.</p>
      </div>`;
    return;
  }

  cartItems.innerHTML = cart.map((item) => {
    const product = products.find((entry) => entry.id === item.id);
    if (!product) return '';
    return `
      <article class="cart-row">
        <img src="${product.image}" alt="${escapeHTML(product.name)}" loading="lazy">
        <div>
          <p class="cart-row-name">${escapeHTML(product.name)}</p>
          <p class="cart-row-price">${formatCurrency(product.price)}</p>
          <div class="quantity-control" aria-label="Quantity for ${escapeHTML(product.name)}">
            <button type="button" data-cart-action="decrease" data-id="${product.id}" aria-label="Decrease quantity">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-cart-action="increase" data-id="${product.id}" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <button class="remove-item" type="button" data-cart-action="remove" data-id="${product.id}" aria-label="Remove ${escapeHTML(product.name)}">
          <i class="fa-regular fa-trash-can" aria-hidden="true"></i>
        </button>
      </article>`;
  }).join('');
}

function renderCheckoutSummary() {
  const checkoutItems = document.getElementById('checkout-items');
  const totals = calculateTotals();
  checkoutItems.innerHTML = cart.map((item) => {
    const product = products.find((entry) => entry.id === item.id);
    if (!product) return '';
    return `
      <div class="checkout-item">
        <div class="checkout-product">
          <img src="${product.image}" alt="">
          <div><strong>${escapeHTML(product.name)}</strong><span>Qty ${item.quantity} · ${formatCurrency(product.price)} each</span></div>
        </div>
        <strong>${formatCurrency(product.price * item.quantity)}</strong>
      </div>`;
  }).join('');
  document.getElementById('checkout-subtotal').textContent = formatCurrency(totals.subtotal);
  document.getElementById('checkout-delivery').textContent = totals.delivery === 0 ? 'FREE' : formatCurrency(totals.delivery);
  document.getElementById('checkout-total').textContent = formatCurrency(totals.total);
}
