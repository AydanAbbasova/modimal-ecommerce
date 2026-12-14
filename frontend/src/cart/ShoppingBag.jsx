import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { getProduct } from '../api/products'
import { limitFor, removeFromCart } from '../store/cartSlice'
import CartItem, { money, cents } from './CartItem'
import './cart.css'

export function BagPanel({ close }) {
  const dialog = useRef(null)
  const empty = useSelector(state => !state.cart.length)
  useEffect(() => {
    const panel = dialog.current
    const trigger = document.activeElement
    panel.showModal()
    return () => {
      panel.close()
      if (trigger?.isConnected) trigger.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog ref={dialog} className={'bag-panel' + (empty ? ' empty' : '')}
      aria-label="Shopping bag" onCancel={close} onClick={event => {
        if (event.target === dialog.current) close()
      }}>
      <button className="bag-close" onClick={close} aria-label="Close shopping bag">
        <img src="/ui/close.svg" alt="" />
      </button>
      <ShoppingBag panel />
    </dialog>
  )
}

function EmptyBag() {
  return (
    <section className="empty-bag">
      <h2>Your Shopping Bag Is Empty</h2>
      <p>Discover Modimal And Add Products To Your Bag</p>
      <Link className="bag-button" to="/collection">Collection</Link>
      <Link className="bag-button" to="/new-in">New In</Link>
      <Link className="bag-button" to="/collection/best-seller">Best Sellers</Link>
    </section>
  )
}

export default function ShoppingBag({ panel = false }) {
  const lines = useSelector(state => state.cart)
  const dispatch = useDispatch()
  const [catalog, setCatalog] = useState({})
  const [retry, setRetry] = useState(0)
  const ids = [...new Set(lines.map(line => line.productId))].join(',')

  useEffect(() => {
    if (!panel) window.scrollTo(0, 0)
  }, [panel])

  useEffect(() => {
    if (!ids) return
    const controller = new AbortController()
    const { signal } = controller
    async function load() {
      const entries = await Promise.all(ids.split(',').map(async id => {
        try {
          return [id, { product: await getProduct(id, signal) }]
        } catch (error) {
          return [id, { error: error.response?.status === 404 ? 'missing' : 'failed' }]
        }
      }))
      if (!signal.aborted) setCatalog(Object.fromEntries(entries))
    }
    load()
    return () => controller.abort()
  }, [ids, retry])

  if (!lines.length) return <EmptyBag />
  const rows = lines.map(line => {
    const { product, error } = catalog[line.productId] || {}
    return { line, product, error, limit: limitFor(lines, line, product) }
  })
  const valid = rows.every(row => row.line.quantity <= row.limit)
  const total = valid ? rows.reduce((sum, { product, line }) =>
    sum + cents(product.finalPrice) * line.quantity, 0) : null
  const count = lines.reduce((sum, line) => sum + line.quantity, 0)

  return (
    <section className={panel ? 'bag-content' : 'shell cart-page'}>
      <header>
        {!panel && <Link to="/collection">Back</Link>}
        <h1>Your Cart</h1>
        {!panel && <Link to="/collection">Continue Shopping</Link>}
      </header>
      {!panel && <div className="cart-columns">
        <strong>Order Summary</strong><span>Price</span><span>Quantity</span><span>Total</span>
      </div>}
      {rows.map(({ line, product, limit, error }, index) => {
        const key = line.productId + ':' + (line.size || '')
        if (product) return <CartItem key={key} index={index} product={product} line={line} limit={limit} />
        if (!error) return <p key={key} role="status">Loading item…</p>
        return (
          <p key={key} role="alert">
            {error === 'missing' ? 'Product no longer available. ' : <>Unable to load item. <button onClick={() => {
              setCatalog({})
              setRetry(retry + 1)
            }}>Retry</button> </>}
            <button onClick={() => dispatch(removeFromCart(line))}>Remove</button>
          </p>
        )
      })}
      {panel ? (valid
        ? <Link className="bag-button" to="/shopping-bag">Check Out</Link>
        : <button className="bag-button" disabled>Check Out</button>) : (
        <div className="cart-summary" style={{ '--rows': rows.length }}>
          <p>Subtotal ({count}) <strong>{valid ? money(total) : '—'}</strong></p>
          {valid ? <Link className="bag-button" to="/checkout">Next</Link>
            : <button className="bag-button" disabled>Next</button>}
        </div>
      )}
    </section>
  )
}
