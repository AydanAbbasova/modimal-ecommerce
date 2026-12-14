import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { getProduct } from '../api/products'
import { removeMissing } from '../store/wishlistSlice'
import ProductCard from '../components/ProductCard'
import './wishlist.css'

export default function Wishlist() {
  const ids = useSelector(state => state.wishlist)
  const dispatch = useDispatch()
  const [products, setProducts] = useState({})
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const pending = ids.filter(id => !products[id]).join(',')

  useEffect(() => { window.scrollTo(0, 0) }, [])

  useEffect(() => {
    if (!pending) return
    const controller = new AbortController()
    const requested = pending.split(',')
    Promise.allSettled(requested.map(id => getProduct(id, controller.signal))).then(results => {
      if (controller.signal.aborted) return
      const found = {}
      const missing = []
      let hasError = false
      results.forEach((result, index) => {
        if (result.status === 'fulfilled') found[requested[index]] = result.value
        else if (result.reason.response?.status === 404) missing.push(requested[index])
        else hasError = true
      })
      if (missing.length) dispatch(removeMissing(missing))
      setProducts(previous => ({ ...previous, ...found }))
      setFailed(hasError)
    })
    return () => controller.abort()
  }, [pending, attempt, dispatch])

  return (
    <section className="shell wish-page">
      <h1>My Wish List</h1>
      <p role="status">{ids.length} {ids.length === 1 ? 'item' : 'items'}</p>
      {!ids.length && <p>Your wish list is empty.</p>}
      {pending && (failed ? <p role="alert">Unable to load some items. <button onClick={() => {
        setFailed(false)
        setAttempt(attempt + 1)
      }}>Retry</button></p> : <p>Loading…</p>)}
      <div className="card-row wish-grid">
        {ids.map(id => products[id] && <ProductCard key={id} product={products[id]} />)}
      </div>
    </section>
  )
}
