import { images } from '../data/images'
import { Link } from 'react-router-dom'

const categories = [
  ['blouses', 'Blouses', 'top-and-blouses'],
  ['pants', 'Pants', 'pants'],
  ['dresses', 'Dresses', 'dresses-and-jumpsuits'],
  ['outwear', 'Outwear', 'outerwear-and-jackets'],
]

export default function Collection() {
  return (
    <section className="shell">
      <h2>Collection</h2>
      <div className="collection-grid">
        {categories.map(([key, label, slug]) => (
          <Link key={key} className={key} to={'/collection?category=' + slug}>
            <span className="category-photo"><img loading="lazy" src={images.home[key]} alt="" /></span>
            <span className="home-link">{label}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
