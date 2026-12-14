import { images } from '../data/images'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getDay } from '../api/modiweek'
import { imageUrl } from '../api/products'
import ProductCard from '../components/ProductCard'
import { DayCards, looks } from '../home/Modiweek'
import './modiweek.css'

export default function ModiweekPage() {
  const { day = 'saturday' } = useParams()
  return <DayLook key={day} day={day} />
}

function DayLook({ day }) {
  const [look, setLook] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    window.scrollTo(0, 0)
    const controller = new AbortController()
    getDay(day, controller.signal).then(result => {
      if (result.item) setLook(result)
      else setError('missing')
    }).catch(err => {
      if (!controller.signal.aborted) setError(err.response?.status === 400 ? 'missing' : 'failed')
    })
    return () => controller.abort()
  }, [day, attempt])

  if (!look) return (
    <p className="shell product-status" role="status">
      {error === 'missing' ? <>Day not found. <Link to="/modiweek">Modiweek</Link></>
        : error ? <>Unable to load Modiweek. <button onClick={() => {
          setError('')
          setAttempt(attempt + 1)
        }}>Retry</button></> : 'Loading Modiweek…'}
    </p>
  )

  const { item, products } = look
  const photo = day === 'saturday' ? images.home.saturday : looks[day]
  const banner = photo || imageUrl(item.headerImage || item.image)
  return (
    <div className="week-page">
      <div className="shell">
        <nav aria-label="Breadcrumb">
          <Link to="/">Home</Link> / <Link to="/modiweek">Modiweek</Link>
        </nav>
        <h1>{item.name}</h1>
        <div className="day-look">
          <img className="day-photo" src={banner} alt={item.name + ' inspiration'} />
          <section className="look-products">
            <h2>Shop The Look</h2>
            <p role="status">{products.length} {products.length === 1 ? 'item' : 'items'}</p>
            {products.length ? (
              <div className="card-row" tabIndex={0} role="group" aria-label="Shop the look">
                {products.map(product => (
                  <ProductCard key={product._id} product={product} showBadge />
                ))}
              </div>
            ) : <p>No products available for this day.</p>}
          </section>
        </div>
      </div>
      <div className="home">
        <section className="shell modiweek" aria-label="Modiweek days">
          <DayCards current={day} />
        </section>
      </div>
    </div>
  )
}
