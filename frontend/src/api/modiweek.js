import api from './client'

export async function getDay(day, signal) {
  const { data } = await api.get('/collections/modiweek', {
    params: { day, limit: 100 }, signal,
  })
  const { collection, products } = data.data
  return { item: collection.items.find(item => item.slug === day), products }
}
