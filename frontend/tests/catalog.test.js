import test from 'node:test'
import assert from 'node:assert/strict'
import { changeFilter, productQuery } from '../src/shop/filters.js'
import { menus, destination } from '../src/layout/menus.js'
import cart, { addToCart, limitFor, updateQuantity, removeFromCart } from '../src/store/cartSlice.js'

test('multi-select values, search and collection scope survive filtering', () => {
  let params = new URLSearchParams()
  for (const size of ['S', 'M']) params = changeFilter(params, 'size', size)
  params = changeFilter(params, 'collections', 'everyday')
  const query = new URLSearchParams(productQuery(params, 'new-in', 'linen'))
  assert.equal(query.get('size'), 'S,M')
  assert.equal(query.get('collection'), 'everyday')
  assert.equal(query.get('scopeCollection'), 'new-in')
  assert.equal(query.get('search'), 'linen')
  assert.equal(productQuery(new URLSearchParams(), 'new-in'), 'scopeCollection=new-in')
})

test('menu links retain the catalog and use backend slugs', () => {
  const menu = menus.find(item => item.path === '/new-in')
  assert.equal(destination(menu, 'Dresses'), '/new-in?category=dresses-and-jumpsuits')
  assert.equal(destination(menu, 'Blouses'), '/new-in?category=top-and-blouses')
  assert.equal(destination(menus[0], 'Best Seller'), '/collection/best-seller')
})

async function products(query) {
  const response = await fetch('http://localhost:5000/api/products?limit=100&' + query,
    { signal: AbortSignal.timeout(30000) })
  assert.equal(response.status, 200)
  const { data, pagination } = await response.json()
  assert.equal(data.length, pagination.total)
  return data
}

test('real catalog, scoped prices, variant links and shared stock', async () => {
  const all = await products('')
  assert.ok(all.length)
  assert.equal(new Set(all.map(item => item._id)).size, all.length)
  for (const item of all) {
    for (const variant of item.colorVariants) {
      if (variant.productId) {
        assert.equal(all.find(p => p._id === variant.productId)?.defaultColor, variant.slug)
      }
    }
  }
  const product = all.find(p => p.inStock && p.stockQuantity >= 2 && p.sizes.length >= 2)
  assert.ok(product)
  const line = addToCart({ product, size: product.sizes[0] })
  const lines = cart(cart([], line), line)
  assert.equal(lines.length, 1)
  assert.equal(lines[0].quantity, 2)
  assert.equal(limitFor(lines, { productId: product._id, size: product.sizes[1] }, product),
    Math.min(100, product.stockQuantity - 2))
  const lineItem = lines[0]
  for (const quantity of [0, -1, 1.5, product.stockQuantity + 1]) {
    assert.equal(cart(lines, updateQuantity({ line: lineItem, product, quantity })), lines)
  }
  assert.equal(limitFor(lines, { ...lineItem, size: null }, product), 0)
  assert.deepEqual(cart(lines, removeFromCart(lineItem)), [])

  for (const scope of new Set(all.flatMap(item => item.collections))) {
    const result = await products(productQuery(new URLSearchParams('sort=price_asc'), scope))
    const expected = all.filter(item => item.collections.includes(scope))
    assert.deepEqual(result.map(item => item._id).sort(), expected.map(item => item._id).sort())
    assert.deepEqual(result.map(item => item.finalPrice), expected.map(item => item.finalPrice).sort((a, b) => a - b))
  }
})
