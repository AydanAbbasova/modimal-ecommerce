import api from './client'

export async function getProduct(id, signal) {
  const { data } = await api.get('/products/' + encodeURIComponent(id), { signal })
  return data.data
}

export async function getSuggestions(product, signal) {
  const { data } = await api.get('/products', {
    params: { category: product.category, limit: 4 }, signal,
  })
  return data.data.filter(item => item._id !== product._id).slice(0, 3)
}

export function imageUrl(path) {
  return new URL(path, api.defaults.baseURL).href
}

export async function getBestSellers(signal) {
  const { data } = await api.get('/products', {
    params: { scopeCollection: 'best-seller', limit: 8 }, signal,
  })
  return data.data
}
