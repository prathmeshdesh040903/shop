const productsEl = document.getElementById('products');
const cartItemsEl = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout-btn');
const messageEl = document.getElementById('message');

async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function showMessage(text, type) {
  messageEl.textContent = text;
  messageEl.className = type;
  setTimeout(() => (messageEl.className = ''), 3000);
}

async function loadProducts() {
  const products = await api('/api/products');
  productsEl.innerHTML = products
    .map(
      (p) => `
      <div class="card">
        <h3>${p.name}</h3>
        <p>$${p.price}</p>
        <button data-add="${p.id}">Add to cart</button>
      </div>`
    )
    .join('');
}

function renderCart(cart) {
  if (cart.items.length === 0) {
    cartItemsEl.innerHTML = '<p>Your cart is empty.</p>';
  } else {
    cartItemsEl.innerHTML = cart.items
      .map(
        (item) => `
        <div class="cart-item">
          <span>${item.name} x ${item.qty} = $${item.subtotal}</span>
          <button class="secondary" data-remove="${item.id}">Remove</button>
        </div>`
      )
      .join('');
  }
  cartTotalEl.textContent = `Total: $${cart.total}`;
  checkoutBtn.disabled = cart.items.length === 0;
}

async function loadCart() {
  renderCart(await api('/api/cart'));
}

// Event delegation: one listener handles all "Add" and "Remove" buttons
productsEl.addEventListener('click', async (e) => {
  const id = e.target.dataset.add;
  if (!id) return;
  try {
    renderCart(await api('/api/cart', { method: 'POST', body: JSON.stringify({ productId: id }) }));
    showMessage('Added to cart', 'success');
  } catch (err) {
    showMessage(err.message, 'error');
  }
});

cartItemsEl.addEventListener('click', async (e) => {
  const id = e.target.dataset.remove;
  if (!id) return;
  renderCart(await api(`/api/cart/${id}`, { method: 'DELETE' }));
});

checkoutBtn.addEventListener('click', async () => {
  try {
    const order = await api('/api/checkout', { method: 'POST' });
    showMessage(`${order.message}. Order #${order.orderId}, total $${order.total}`, 'success');
    await loadCart();
  } catch (err) {
    showMessage(err.message, 'error');
  }
});

loadProducts();
loadCart();