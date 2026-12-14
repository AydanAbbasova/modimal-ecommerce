import { useEffect, useRef, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { useDispatch, useStore } from 'react-redux'
import { addToCart, limitFor, sameLine } from '../store/cartSlice'
import { getProduct } from '../api/products'

import WishlistButton from '../components/WishlistButton'

export default function Selection({ product, color, onColor }) {
  const { openBag } = useOutletContext()
  const dispatch = useDispatch()
  const store = useStore()
  const request = useRef(null)
  const [adding, setAdding] = useState(false)
  useEffect(() => () => request.current?.abort(), [])
  const [size, setSize] = useState('')
  const [message, setMessage] = useState('')
  const previewOnly = color && !color.productId && color.slug !== product.defaultColor
  const available = product.inStock && product.stockQuantity > 0
  const money = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: product.currency, minimumFractionDigits: 0,
  })

  async function add() {
    if (adding || !available || previewOnly) return
    if (!size && product.sizes.length) {
      setMessage('Please select a size.')
      return
    }
    const controller = new AbortController()
    request.current = controller
    setAdding(true)
    setMessage('')
    try {
      const fresh = await getProduct(product._id, controller.signal)
      if (controller.signal.aborted) return
      const lines = store.getState().cart
      const line = { productId: fresh._id, size: size || undefined }
      const current = lines.find(item => sameLine(item, line))
      if (!current && lines.length >= 100) return setMessage('Your bag is full.')
      if (fresh.sizes.length && !fresh.sizes.includes(size)) return setMessage('Size unavailable.')
      if ((current?.quantity || 0) >= limitFor(lines, line, fresh)) {
        return setMessage('No more units available for this product.')
      }
      dispatch(addToCart({ product: fresh, size: line.size }))
      openBag()
    } catch (error) {
      if (!controller.signal.aborted) setMessage(error.response?.status === 404
        ? 'Product no longer available.' : 'Unable to check stock. Please try again.')
    } finally {
      if (!controller.signal.aborted) setAdding(false)
    }
  }

  function showSection(id) {
    const section = document.getElementById(id)
    section.open = true
    section.querySelector('summary').focus()
    section.scrollIntoView({ block: 'start' })
  }

  return (
    <section className="selection">
      <header>
        <h1>{product.name}</h1>
        <strong>
          {product.finalPrice < product.price && <del>{money.format(product.price)}</del>}
          {money.format(product.finalPrice)}
        </strong>
      </header>
      <p>{product.subtitle}</p>
      <div className="colors">
        Colors <span>{color?.name}</span>
        <div>
          {product.colorVariants.map(item => {
            const props = {
              'aria-label': item.name, title: item.name,
              'aria-current': item.slug === color?.slug,
              style: { backgroundColor: item.hex },
            }
            return item.productId && item.productId !== product._id
              ? <Link key={item.slug} {...props} to={'/products/' + item.productId} />
              : <button key={item.slug} {...props} onClick={() => onColor(item)} />
          })}
        </div>
      </div>
      <button className="size-guide" disabled={!product.fitting} onClick={() => showSection('fitting')}>
        Size Guide
      </button>
      <select value={size} aria-label="Size" disabled={previewOnly || adding || !available || !product.sizes.length}
        onChange={event => { setSize(event.target.value); setMessage('') }}>
        <option value="" disabled>Size</option>
        {product.sizes.map(value => <option key={value}>{value}</option>)}
      </select>
      <button className="add-product" disabled={previewOnly || adding || !available} onClick={add}>
        {adding ? 'Checking Stock…' : available ? 'Add To Cart' : 'Out Of Stock'}
      </button>
      {previewOnly && <p role="status">This color is available for preview only.</p>}
      {message && <p role="status">{message}</p>}
      <div className="product-actions">
        <button disabled={!product.shippingAndReturns} onClick={() => showSection('shipping')}>Easy Return</button>
        <WishlistButton product={product} withText />
      </div>
    </section>
  )
}
