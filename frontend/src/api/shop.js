import api from './client'

export async function getShopFilters(signal, scopeCollection, search) {
  const { data } = await api.get('/products/filters', { signal, params: { scopeCollection, search } })
  return data.data
}

export async function getShopPage(query, page, signal) {
  const params = new URLSearchParams(query)
  params.set('page', page)
  params.set('limit', 6)
  const { data } = await api.get('/products', { params, signal })
  return { products: data.data, pagination: data.pagination }
}

export async function getBundleCount(signal) {
  const { data } = await api.get('/bundles', { signal })
  return data.pagination.total
}
