const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Sample products (in a real shop these would come from a database)
const products = [
  { id: 1, name: 'Wireless Headphones', price: 2999 },
  { id: 2, name: 'Smart Watch', price: 4999 },
  { id: 3, name: 'Running Shoes', price: 3499 },
  { id: 4, name: 'Backpack', price: 1499 },
];

// In-memory cart: { productId: quantity }
let cart = {};

function cartView() {
  const items = Object.entries(cart).map(([id, qty]) => {
    const product = products.find((p) => p.id === Number(id));
    return { ...product, qty, subtotal: product.price * qty };
  });
  const total = items.reduce((sum, item) => sum + item.subtotal, 0);
  return { items, total };
}

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.get('/api/products', (req, res) => res.json(products));

app.get('/api/cart', (req, res) => res.json(cartView()));

app.post('/api/cart', (req, res) => {
  const id = Number(req.body.productId);
  const product = products.find((p) => p.id === id);
  if (!product) return res.status(404).json({ error: 'Product not found' });

  cart[id] = (cart[id] || 0) + 1;
  res.json(cartView());
});

app.delete('/api/cart/:id', (req, res) => {
  delete cart[Number(req.params.id)];
  res.json(cartView());
});

app.post('/api/checkout', (req, res) => {
  const view = cartView();
  if (view.items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }
  const orderId = Date.now();
  cart = {};
  res.json({ message: 'Order placed successfully', orderId, total: view.total });
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`Shop running on port ${PORT}`));
}

module.exports = app;