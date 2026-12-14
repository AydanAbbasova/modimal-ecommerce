import { Link } from 'react-router-dom'
import { imageUrl } from '../api/products'
import WishlistButton from './WishlistButton'

export default function ProductCard({ product, showBadge = false }) {
  const { _id, name, subtitle, finalPrice, currency, images, colorOptions } = product
  const money = value => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value)

  return (
    <article className="product-card">
      <Link to={'/products/' + _id}>
        <div className="product-photo">
          <img loading="lazy" src={imageUrl(images[0])} alt="" />
          {showBadge && product.isNew && <span className="new-badge">New</span>}
          {(!product.inStock || product.stockQuantity <= 0) && <span className="sold-out">Out Of Stock</span>}
          <span className="product-next">Next</span>
        </div>
        <h3 title={name}>{name}</h3>
        <div className="product-info">
          <span title={subtitle}>{subtitle}</span>
          <strong>
            {finalPrice < product.price && <del>{money(product.price)}</del>}
            {money(finalPrice)}
          </strong>
        </div>
        <div className="swatches">
          {colorOptions.map(color => (
            <span key={color.name} title={color.name} style={{ backgroundColor: color.hex }} />
          ))}
        </div>
      </Link>
      <WishlistButton product={product} />
    </article>
  )
}
