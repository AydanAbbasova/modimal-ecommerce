import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getBundleCount } from '../api/shop'

export default function RouteNotice({ title, message }) {
  useEffect(() => { window.scrollTo(0, 0) }, [title])
  return (
    <section className="shell route-notice">
      <h1>{title || 'Page not found'}</h1>
      {title && <p role="status">{message || 'This section is currently unavailable.'}</p>}
      <Link to="/">Back to Home</Link>
    </section>
  )
}

export function Bundles() {
  const [message, setMessage] = useState('Loading bundles...')
  useEffect(() => {
    const controller = new AbortController()
    getBundleCount(controller.signal)
      .then(count => setMessage(count === 0 ? 'No bundles available.' : 'Bundle browsing is currently unavailable.'))
      .catch(() => {
        if (!controller.signal.aborted) setMessage('Unable to load bundles.')
      })
    return () => controller.abort()
  }, [])
  return <RouteNotice title="Bundles" message={message} />
}
