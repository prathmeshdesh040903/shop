const { test, before, after } = require('node:test');
const assert = require('node:assert');
const app = require('../server');

let server;
let base;

before(() => new Promise((resolve) => {
  server = app.listen(0, () => {
    base = `http://localhost:${server.address().port}`;
    resolve();
  });
}));

after(() => new Promise((resolve) => server.close(resolve)));

test('health endpoint returns ok', async () => {
  const res = await fetch(`${base}/api/health`);
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(await res.json(), { status: 'ok' });
});

test('products endpoint returns a list', async () => {
  const res = await fetch(`${base}/api/products`);
  const products = await res.json();
  assert.ok(products.length > 0);
});

test('add to cart, then checkout', async () => {
  let res = await fetch(`${base}/api/cart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId: 1 }),
  });
  const cart = await res.json();
  assert.strictEqual(cart.items.length, 1);

  res = await fetch(`${base}/api/checkout`, { method: 'POST' });
  assert.strictEqual(res.status, 200);
});