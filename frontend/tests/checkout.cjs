const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')

async function verify(page) {
  const origin = 'http://localhost:5173'
  const email = 'demo@example.test'
  const user = { id: '123456789012345678901234', name: 'Demo User', email }
  const payload = Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 600 }))
  const token = 'mock.' + payload.toString('base64url') + '.mock'
  const response = await page.request.get('http://localhost:5000/api/products?limit=100')
  assert.equal(response.status(), 200)
  const { data } = await response.json()
  const product = data.find(item => item.inStock && item.sizes.length && item.stockQuantity >= 2)
  assert.ok(product)
  const line = { productId: product._id, size: product.sizes[0], quantity: 2 }
  const total = Math.round(product.finalPrice * 100) * line.quantity / 100
  const cart = () => page.evaluate(() => JSON.parse(localStorage.getItem('modimal.cart')))
  const posts = []
  const errors = []
  page.on('pageerror', error => errors.push(error.name))

  // Only the isolated browser receives this module. No writes may reach a server.
  await page.route('**/*', async route => {
    const request = route.request()
    const url = new URL(request.url())
    if (request.method() === 'GET') {
      if (url.origin === origin && url.pathname === '/src/api/checkout.js') {
        const original = await route.fetch()
        const body = (await original.text()).replace(/const sandbox\s*=\s*null/, "const sandbox = '/mock'")
        return route.fulfill({ response: original, body })
      }
      if (url.pathname === '/api/auth/me') return route.fulfill({ json: { success: true, data: user } })
      return route.continue()
    }
    if (url.pathname === '/api/auth/login') {
      return route.fulfill({ json: { success: true, data: { user, token } } })
    }
    if (url.origin === origin && url.pathname === '/mock/payment/checkout') {
      posts.push(request.postDataJSON())
      if (posts.length === 1) return route.fulfill({ status: 409, json: { success: false } })
      return route.fulfill({ json: {
        success: true, status: 'success', paymentId: 'DEMO-' + crypto.randomUUID(), total, currency: 'USD',
      } })
    }
    errors.push(url.pathname)
    return route.abort()
  })

  await page.goto(origin + '/login')
  await page.evaluate(item => localStorage.setItem('modimal.cart', JSON.stringify([item])), line)
  await page.goto(origin + '/checkout')
  await page.fill('[name=email]', email)
  await page.fill('[name=password]', crypto.randomUUID())
  await page.click('.auth-submit')
  const proceed = () => page.click('.checkout-action')
  await page.waitForSelector('.address-preview')
  await proceed()
  assert.equal(await page.getAttribute('[name=country]', 'aria-invalid'), 'true')
  const fields = { first: 'Demo', last: 'User', country: 'Test', address: 'Example',
    city: 'Test', zip: '12345', phone: '+12345678901' }
  for (const [name, value] of Object.entries(fields)) await page.fill('[name=' + name + ']', value)

  for (let attempt = 1; attempt <= 2; attempt++) {
    await page.waitForSelector('.address-preview')
    assert.equal(await page.inputValue('[name=city]'), fields.city)
    await proceed()
    await page.waitForSelector('.shipping-preview')
    await proceed()
    await page.waitForSelector('.payment-preview')
    await page.locator('.checkout form').evaluate(form => {
      form.requestSubmit()
      form.requestSubmit()
    })
    await page.waitForSelector('.checkout-result')
    assert.equal(posts.length, attempt)
    assert.deepEqual(posts[0].items, [{ type: 'product', ...line }])
    assert.deepEqual(Object.keys(posts[0]).sort(), ['idempotencyKey', 'items', 'paymentMethod'])
    if (attempt === 1) {
      await page.waitForSelector('.checkout-result [role=alert]')
      assert.deepEqual(await cart(), [line])
      await proceed()
    }
  }
  assert.ok(posts[0].idempotencyKey)
  assert.equal(posts[0].idempotencyKey, posts[1].idempotencyKey)
  assert.deepEqual(await cart(), [])
  assert.deepEqual(errors, [])
  console.log('Mock login, validation, totals, retry and checkout passed.')
}

async function run() {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    await verify(await browser.newPage({ serviceWorkers: 'block' }))
  } finally {
    await browser.close()
  }
}

run().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
