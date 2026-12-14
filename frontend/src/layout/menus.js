const categories = ['Shop All', 'Tops & Blouses', 'Tees', 'Pants', 'Jackets & Outwears', 'Pullovers', 'Dresses & Jumpsuits', 'Shorts & Skirts']
const sustainability = ['Mission', 'Processing', 'Materials', 'Packaging', 'Product Care', 'Our Suppliers']

export const menus = [
  {
    label: 'Collection',
    path: '/collection',
    groups: {
      Category: ['Shop All', 'Boluses & Top', 'Pants', 'Dresses & Jumpsuits', 'Outwear & Jackets', 'Pullovers', 'Tees', 'Shorts & Skirts'],
      Featured: ['New In', 'Modiweek', 'Plus Size', 'Best Seller'],
      More: ['Bundles', 'Occasion Wear', 'Matching Set', 'Suiting'],
    },
    photos: [['blouses', 'Blouses'], ['plus', 'Plus Size']],
  },
  {
    label: 'New In',
    path: '/new-in',
    groups: { Category: categories, Trending: ['Plus Size', 'Fall Collection', 'Modiweek'] },
    photos: [['fall', 'Fall Collection'], ['top', 'Blouses'], ['dress', 'Dresses']],
  },
  { label: 'Modiweek', path: '/modiweek' },
  {
    label: 'Plus Size',
    path: '/plus-size',
    groups: { Category: categories },
    photos: [['plus-pants', 'Pants'], ['white-dress', 'Dresses'], ['black-blouse', 'Blouses']],
  },
  {
    label: 'Sustainability',
    path: '/sustainability',
    groups: { Sustainability: sustainability },
    photos: [['fabric', ''], ['sustainable', '']],
  },
]

const categorySlugs = {
  'Boluses & Top': 'top-and-blouses',
  'Tops & Blouses': 'top-and-blouses',
  'Jackets & Outwears': 'outerwear-and-jackets',
  Dresses: 'dresses-and-jumpsuits',
  Blouses: 'top-and-blouses',
  Pants: 'pants',
  'Dresses & Jumpsuits': 'dresses-and-jumpsuits',
  'Outwear & Jackets': 'outerwear-and-jackets',
  Pullovers: 'pullovers',
  'Shorts & Skirts': 'shorts-and-skirts',
}

export const newInAliases = {
  'tops-blouses': 'Tops & Blouses',
  blouses: 'Blouses',
  pants: 'Pants',
  'jackets-outwears': 'Jackets & Outwears',
  pullovers: 'Pullovers',
  'dresses-jumpsuits': 'Dresses & Jumpsuits',
  dresses: 'Dresses',
  'shorts-skirts': 'Shorts & Skirts',
}

export function destination(menu, label) {
  const { path } = menu
  if (!label || label === 'Shop All') return path
  if (path === '/sustainability') {
    const separator = ['Materials', 'Mission'].includes(label) ? '/' : '#'
    return path + separator + label.toLowerCase().replaceAll(' ', '-')
  }
  const category = categorySlugs[label]
  if (category) return path + '?category=' + category
  if (label === 'Best Seller') return '/collection/best-seller'
  const linked = menus.find(item => item.label === label)
  return linked?.path || path + '/' + label.toLowerCase().replaceAll(' ', '-')
}
