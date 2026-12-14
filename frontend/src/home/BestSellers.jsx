import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getBestSellers } from '../api/products'
import ProductCard from '../components/ProductCard'
import CardRow from './CardRow'

export default function BestSellers() {
  const [products, setProducts] = useState([])
  const [attempt, setAttempt] = useState(0)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      if (controller.signal.aborted) return
      try {
        const items = await getBestSellers(controller.signal)
        if (!controller.signal.aborted) setProducts(items)
      } catch {
        if (!controller.signal.aborted) setFailed(true)
      }
    }
    queueMicrotask(load)
    return () => controller.abort()
  }, [attempt])

  return (
    <section className="shell sellers">
      <h2>Best Sellers</h2>
      <Link className="view-all" to="/collection/best-seller">View All</Link>
      {failed && <p role="alert">Unable to load products. <button onClick={() => {
        setFailed(false)
        setAttempt(attempt + 1)
      }}>Retry</button></p>}
      <CardRow label="Best Sellers">
        {products.map(product => <ProductCard key={product._id} product={product} />)}
      </CardRow>
    </section>
  )
}
