import api from './client'
import { getProduct } from './products'
import { limitFor } from '../store/cartSlice'

// No approved test server. Only Playwright substitutes an intercepted mock origin.
const sandbox = null
export const canSubmit = Boolean(sandbox)

export async function reviewCart(lines, signal) {
  const ids = [...new Set(lines.map(line => line.productId))]
  const products = await Promise.all(ids.map(id => getProduct(id, signal)))
  return lines.map(line => {
    const product = products.find(item => item._id === line.productId)
    if (!product || !Number.isFinite(product.finalPrice) || product.finalPrice < 0 ||
        !Number.isInteger(line.quantity) || line.quantity < 1 ||
        !(line.quantity <= limitFor(lines, line, product))) {
      throw new Error('Review stock, size and quantity in your cart.')
    }
    return { line, product }
  })
}

export async function submitCheckout(lines, idempotencyKey, token, signal) {
  if (!sandbox) throw new Error('Checkout disabled')
  const items = lines.map(({ productId, size, quantity }) => ({ type: 'product', productId, size, quantity }))
  const { data } = await api.post('/payment/checkout', { items, paymentMethod: 'demo', idempotencyKey }, {
    baseURL: sandbox, signal, timeout: 15000, headers: { Authorization: 'Bearer ' + token },
  })
  if (data?.success !== true || data.status !== 'success' || data.currency !== 'USD' ||
      !Number.isFinite(data.total) || data.total < 0 || typeof data.paymentId !== 'string' ||
      !/^DEMO-[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(data.paymentId)) throw new Error('Unconfirmed')
  return data
}
