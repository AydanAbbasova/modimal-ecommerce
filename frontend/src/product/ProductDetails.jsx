import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProduct, getSuggestions } from '../api/products'
import ProductCard from '../components/ProductCard'
import Gallery from './Gallery'
import Selection from './Selection'
import './product.css'

export default function ProductDetails() {
  const { id } = useParams()
  return <ProductPage key={id} id={id} />
}

// StrictMode can clean up the first effect before its request starts.
function loadProductData(load, onSuccess, onError) {
  const controller = new AbortController()
  const { signal } = controller
  queueMicrotask(async () => {
    if (signal.aborted) return
    try {
      const data = await load(signal)
      if (!signal.aborted) onSuccess(data)
    } catch (error) {
      if (!signal.aborted) onError(error)
    }
  })
  return () => controller.abort()
}

function ProductPage({ id }) {
  const [product, setProduct] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [localColor, setLocalColor] = useState(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    if (!/^[a-f\d]{24}$/i.test(id)) {
      setError('missing')
      return
    }
    return loadProductData(signal => getProduct(id, signal), setProduct, error => {
      setError(error.response?.status === 404 ? 'missing' : 'failed')
    })
  }, [id, attempt])

  if (!product) return (
    <p className="shell product-status" role="status">
      {error === 'missing' ? <>Product not found. <Link to="/collection">Shop All</Link></>
        : error ? <>Unable to load product. <button onClick={() => {
          setError('')
          setAttempt(attempt + 1)
        }}>Retry</button></> : 'Loading product…'}
    </p>
  )

  const color = localColor || product.colorVariants.find(item => item.slug === product.defaultColor)
  const category = product.category.split('-').map(word =>
    word === 'and' ? '&' : word[0].toUpperCase() + word.slice(1)).join(' ')
  const plus = product.collections.includes('plus-size')
  return (
    <div className={'shell product-page' + (plus ? ' plus-product' : '')}>
      <nav aria-label="Breadcrumb">
        <Link to="/">Home</Link> /
        <Link to={(plus ? '/plus-size' : '/collection') + '?category=' + product.category}>{category}</Link> /
        <span aria-current="page">{product.name}</span>
      </nav>
      <div className="product-layout">
        <Gallery key={'gallery-' + color?.slug} images={localColor?.images?.length ? localColor.images : product.images}
          name={product.name} />
        <Selection key={color?.slug} product={product} color={color} onColor={setLocalColor} />
        <section className="product-description">
          <h2>Description</h2>
          <p>{product.description}</p>
          {product.productDetails?.length > 0 && <ul>
            {product.productDetails.map(detail => <li key={detail}>{detail}</li>)}
          </ul>}
        </section>
        <Information product={product} />
      </div>
      <Suggestions product={product} />
    </div>
  )
}

function Information({ product }) {
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 760px)').matches)
  useEffect(() => {
    const screen = window.matchMedia('(max-width: 760px)')
    const update = () => setMobile(screen.matches)
    screen.addEventListener('change', update)
    return () => screen.removeEventListener('change', update)
  }, [])
  const sections = [
    ['fitting', 'Fitting', product.fitting],
    ['care', 'Fabric & Care', product.careInstructions],
    ['details', 'Product Details', product.productDetailsDescription],
    ['shipping', 'Shipping & Return', product.shippingAndReturns],
  ]
  return (
    <div className="product-sections">
      {sections.map(([id, label, text], index) => text && (
        <details key={id} id={id} open={index % 2 === (mobile ? 0 : 1)}>
          <summary>{label}</summary>
          <p>{text}</p>
        </details>
      ))}
    </div>
  )
}

function Suggestions({ product }) {
  const [items, setItems] = useState([])
  useEffect(() => {
    return loadProductData(signal => getSuggestions(product, signal), setItems, () => setItems(null))
  }, [product])
  if (!items) return <p role="status">Suggestions unavailable.</p>
  if (!items.length) return null
  return (
    <section className="suggestions">
      <h2>You May Also Like</h2>
      <div className="card-row">
        {items.map(item => <ProductCard key={item._id} product={item} />)}
      </div>
    </section>
  )
}
