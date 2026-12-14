import { Link } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { decreaseQuantity, increaseQuantity, removeFromCart } from '../store/cartSlice'
import { imageUrl } from '../api/products'

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
export const cents = value => Math.round(value * 100)
export const money = value => usd.format(value / 100)

export default function CartItem({ product, line, limit, index }) {
  const dispatch = useDispatch()
  const color = product.colorVariants.find(item => item.slug === product.defaultColor)
  const price = cents(product.finalPrice)
  const invalidSize = product.sizes.length ? !product.sizes.includes(line.size) : Boolean(line.size)
  const warning = !product.inStock || !product.stockQuantity ? 'Out of stock'
    : invalidSize ? 'Size unavailable'
    : line.quantity > limit ? 'Not enough stock' : ''

  return (
    <article className="cart-item" data-single={line.quantity === 1} style={{ '--index': index }}>
      <Link className="cart-product" to={'/products/' + product._id}>
        <img src={imageUrl(product.images[0])} alt="" />
        <strong title={product.name}>{product.name}</strong>
      </Link>
      <span className="cart-size">Size: {line.size || '—'}</span>
      <span className="cart-color">Color: {color?.name || product.defaultColor}</span>
      <button className="cart-remove" aria-label={'Remove ' + product.name}
        onClick={() => dispatch(removeFromCart(line))}><img src="/ui/close.svg" alt="" /></button>
      <span className="cart-price">
        {product.finalPrice < product.price && <del>{money(cents(product.price))}</del>}
        {money(price)}
      </span>
      <div className="cart-quantity">
        <button aria-label="Decrease quantity" disabled={line.quantity <= 1}
          onClick={() => dispatch(decreaseQuantity({ line, product }))}>−</button>
        <output>{line.quantity}</output>
        <button aria-label="Increase quantity" disabled={line.quantity >= limit}
          onClick={() => dispatch(increaseQuantity({ line, product }))}>+</button>
      </div>
      <strong className="cart-total">
        {line.quantity === 1 && product.finalPrice < product.price && <del>{money(cents(product.price))}</del>}
        {money(price * line.quantity)}
      </strong>
      {warning && <small role="alert">{warning}</small>}
    </article>
  )
}
