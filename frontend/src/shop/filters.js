const sortOptions = [
  { slug: 'newest', name: 'Newest' },
  { slug: 'price_asc', name: 'Price: Low To High' },
  { slug: 'price_desc', name: 'Price: High To Low' },
]

export function filterGroups(options, scope) {
  return [
    { key: 'sort', title: 'Sort By', items: sortOptions, single: true },
    { key: 'size', title: 'Size', items: options.sizes },
    { key: 'color', title: 'Color', items: options.colors },
    { key: 'collections', title: 'Collection', items: options.collections.filter(item => item.slug !== scope) },
    { key: 'inStock', title: 'Availability', single: true, items: [
      { slug: 'true', name: 'In Stock', count: options.availability.inStock },
      { slug: 'false', name: 'Out Of Stock', count: options.availability.outOfStock },
    ] },
    { key: 'fabric', title: 'Fabric', disabled: true,
      items: ['Cotton', 'Linen', 'Wool', 'Silk', 'Cashmere'].map(name => ({ name })) },
    { key: 'category', title: 'Category', items: options.categories },
    { key: 'price', title: 'Price', items: [] },
  ].filter(group => group.items.length || group.key === 'price')
}

export function values(params, key) {
  return params.get(key)?.split(',') || []
}

export function changeFilter(params, key, value, single = false) {
  const next = new URLSearchParams(params)
  const selected = values(params, key)
  const list = selected.includes(value)
    ? selected.filter(item => item !== value)
    : single ? [value] : [...selected, value]
  if (list.length && list[0] !== 'newest') next.set(key, list.join(','))
  else next.delete(key)
  return next
}

export function productQuery(params, scopeCollection, search) {
  const query = new URLSearchParams()
  if (search) query.set('search', search)
  if (scopeCollection) query.set('scopeCollection', scopeCollection)
  for (const key of ['size', 'color', 'category', 'inStock', 'minPrice', 'maxPrice', 'sort']) {
    if (params.get(key)) query.set(key, params.get(key))
  }
  if (params.get('collections')) query.set('collection', params.get('collections'))
  return query.toString()
}

export function selectedFilters(params, groups) {
  const chips = []
  for (const group of groups) {
    if (group.disabled || group.key === 'price') continue
    for (const value of values(params, group.key)) {
      const option = group.items.find(item => (item.slug || item.name) === value)
      chips.push({ key: group.key, value, label: option?.name || value })
    }
  }
  for (const key of ['minPrice', 'maxPrice']) {
    const value = params.get(key)
    if (value) chips.push({ key, value, label: (key === 'minPrice' ? 'Min $' : 'Max $') + value })
  }
  return chips
}
