import { createSlice } from '@reduxjs/toolkit'

export const cartKey = 'modimal.cart'

export function sameLine(a, b) {
  return a.productId === b.productId && a.size === b.size
}

function restore() {
  const lines = []
  try {
    const stored = JSON.parse(localStorage.getItem(cartKey))
    if (!Array.isArray(stored)) return []
    for (const item of stored) {
      if (typeof item?.productId !== 'string' || !/^[a-f0-9]{24}$/i.test(item.productId)) continue
      const { size, quantity } = item
      if (!Number.isInteger(quantity) || quantity < 1) continue
      if (size !== undefined && (typeof size !== 'string' || !size.trim() || size.length > 60)) continue
      const line = { productId: item.productId.toLowerCase(), size, quantity: Math.min(quantity, 100) }
      const existing = lines.find(entry => sameLine(entry, line))
      if (existing) existing.quantity = Math.min(100, existing.quantity + line.quantity)
      else if (lines.length < 100) lines.push(line)
    }
  } catch {
    return []
  }
  return lines
}

export function limitFor(lines, line, product) {
  if (!product?.inStock || product.currency !== 'USD' || product._id !== line.productId ||
      !Number.isInteger(product.stockQuantity) || !Number.isFinite(product.finalPrice) ||
      product.finalPrice < 0) return 0
  if (product.sizes.length ? !product.sizes.includes(line.size) : line.size !== undefined) return 0
  const other = lines.reduce((sum, entry) =>
    entry.productId === line.productId && !sameLine(entry, line) ? sum + entry.quantity : sum, 0)
  return Math.max(0, Math.min(100, product.stockQuantity - other))
}

function change(lines, { line, quantity, product }) {
  if (product._id !== line.productId || !Number.isInteger(quantity) || quantity < 1) return
  const current = lines.find(entry => sameLine(entry, line))
  if (!current) return
  if (quantity < current.quantity || quantity <= limitFor(lines, line, product)) current.quantity = quantity
}

const cart = createSlice({
  name: 'cart',
  initialState: restore,
  reducers: {
    addToCart(lines, { payload: { product, size } }) {
      const line = { productId: product._id, size, quantity: 1 }
      const existing = lines.find(entry => sameLine(entry, line))
      if (existing) change(lines, { product, line, quantity: existing.quantity + 1 })
      else if (lines.length < 100 && limitFor(lines, line, product) >= 1) lines.push(line)
    },
    removeFromCart: (lines, { payload }) => lines.filter(line => !sameLine(line, payload)),
    increaseQuantity(lines, { payload }) {
      change(lines, { ...payload, quantity: payload.line.quantity + 1 })
    },
    decreaseQuantity(lines, { payload }) {
      change(lines, { ...payload, quantity: payload.line.quantity - 1 })
    },
    updateQuantity(lines, { payload }) { change(lines, payload) },
    clearCart: () => [],
  },
})

export const { addToCart, removeFromCart, increaseQuantity, decreaseQuantity, updateQuantity, clearCart } = cart.actions
export default cart.reducer
