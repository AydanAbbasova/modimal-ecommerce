import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { getShopFilters, getShopPage } from '../api/shop'
import ProductCard from '../components/ProductCard'
import ShopBanner from './ShopBanner'
import Filters, { Chips } from './Filters.jsx'
import { filterGroups, productQuery, values } from './filters'
import './shop.css'

export default function ShopAll(props) {
  const [params] = useSearchParams()
  const { pathname } = useLocation()
  const catalog = !props.collection && !props.plusSize && !props.searchPage
  const newIn = catalog && params.get('collection') === 'new-in'
  const best = params.get('sort') === 'best-seller'
  if (newIn || best) {
    const next = new URLSearchParams(params)
    if (newIn) next.delete('collection')
    if (best) {
      next.delete('sort')
      if (newIn || !catalog) next.set('collections', 'best-seller')
    }
    const path = newIn ? '/new-in' : catalog ? '/collection/best-seller' : pathname
    return <Navigate replace to={{ pathname: path, search: next.toString() }} />
  }
  return <Catalog {...props} />
}

function Catalog({ plusSize = false, searchPage = false, collection, title }) {
  const [urlParams, setParams] = useSearchParams()
  const term = searchPage ? urlParams.get('q')?.trim() : undefined
  const location = useLocation()
  const scope = plusSize ? 'plus-size' : collection
  const params = useMemo(() => {
    const filters = new URLSearchParams(urlParams)
    filters.delete('q')
    return filters
  }, [urlParams])
  const [groups, setGroups] = useState([])
  const [filtersFailed, setFiltersFailed] = useState(false)
  const [products, setProducts] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [retry, setRetry] = useState(0)
  const [panelOpen, setPanelOpen] = useState(false)
  const dialog = useRef(null)
  const request = useRef(null)
  useEffect(() => { window.scrollTo(0, 0) }, [location.pathname, scope])
  const query = productQuery(params, scope, term)
  const selected = values(params, 'category')
  const category = groups.find(group => group.key === 'category')?.items
    .filter(item => selected.includes(item.slug)).map(item => item.name).join(', ')

  useEffect(() => {
    if (searchPage && !term) return
    const controller = new AbortController()
    setFiltersFailed(false)
    setGroups([])
    getShopFilters(controller.signal, scope, term)
      .then(options => {
        if (!controller.signal.aborted) setGroups(filterGroups(options, scope))
      })
      .catch(() => {
        if (!controller.signal.aborted) setFiltersFailed(true)
      })
    return () => controller.abort()
  }, [retry, scope, searchPage, term])

  async function loadPage(search, page) {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    setLoading(true)
    setError(false)
    try {
      const result = await getShopPage(search, page, controller.signal)
      if (controller.signal.aborted) return
      setProducts(previous => page === 1 ? result.products : [...previous, ...result.products])
      setPagination(result.pagination)
    } catch {
      if (!controller.signal.aborted) setError(true)
    } finally {
      if (!controller.signal.aborted) setLoading(false)
    }
  }

  useEffect(() => {
    setProducts([])
    setPagination(null)
    if (searchPage && !term) return
    loadPage(query, 1)
    return () => request.current?.abort()
  }, [query, searchPage, term])

  useEffect(() => {
    if (!panelOpen) return
    const panel = dialog.current
    panel.showModal()
    const desktop = window.matchMedia('(min-width: 961px)')
    const close = () => panel.close()
    desktop.addEventListener('change', close)
    return () => desktop.removeEventListener('change', close)
  }, [panelOpen])

  function apply(next) {
    if (panelOpen) dialog.current.close()
    if (next.toString() === params.toString()) return
    const updated = new URLSearchParams(next)
    if (term) updated.set('q', term)
    setParams(updated, { preventScrollReset: true, state: location.state })
  }

  if (searchPage && !term) return null
  const filterProps = { groups, params, apply, compact: plusSize || searchPage }
  const nextPage = (pagination?.page || 0) + 1
  return (
    <section className={searchPage ? 'shop search-results' : plusSize ? 'shop plus-size-page' : 'shop'}>
      {searchPage ? (
        <p className="search-count" role="status">
          {pagination && pagination.total + (pagination.total === 1 ? ' item' : ' items')}
        </p>
      ) : <>
      <div className="shell shop-heading">
        <nav aria-label="Breadcrumb">
          <Link to="/">Home</Link><span>/</span>
          <h1>{plusSize ? 'Plus Size' : title || category || 'Shop All'}</h1>
        </nav>
        <span role="status">{pagination && pagination.total + (pagination.total === 1 ? ' product' : ' products')}</span>
      </div>
      <ShopBanner plusSize={plusSize} />
      </>}
      <div className="shell shop-body">
        {filtersFailed && <p role="alert">Filters unavailable. <button onClick={() => {
          setFiltersFailed(false)
          setRetry(retry + 1)
        }}>Retry</button></p>}
        <aside>{groups.length > 0 && <Filters {...filterProps} />}</aside>
        <div className="mobile-filters">
          <button className="open-filters" disabled={!groups.length} onClick={() => setPanelOpen(true)}>
            <img src="/ui/tune.svg" alt="" />Filter
          </button>
          <Chips params={params} groups={groups} onChange={apply} />
        </div>
        {panelOpen && (
          <dialog ref={dialog} aria-label="Filters" onClose={() => setPanelOpen(false)}>
            <Filters {...filterProps} mobile close={() => dialog.current.close()} />
          </dialog>
        )}
        <div className="shop-results" aria-busy={loading}>
          {products.length > 0 && (
            <div className="card-row shop-grid">
              {products.map(product => <ProductCard key={product._id} product={product} showBadge />)}
            </div>
          )}
          {loading && <p role="status">Loading products…</p>}
          {error && <p role="alert">Unable to load products. <button onClick={() => loadPage(query, nextPage)}>Retry</button></p>}
          {!loading && !error && !products.length && (
            <p role="status">No products found. {params.size > 0 && <button onClick={() => apply(new URLSearchParams())}>Clear All Filters</button>}</p>
          )}
          {pagination?.hasNextPage && !error && (
            <button className="load-more" disabled={loading} onClick={() => loadPage(query, nextPage)}>Load More</button>
          )}
        </div>
      </div>
    </section>
  )
}
