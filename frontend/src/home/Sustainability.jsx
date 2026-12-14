import { images } from '../data/images'
import { Link } from 'react-router-dom'

export default function Sustainability() {
  return (
    <section className="responsibility" aria-label="Sustainability">
      <img loading="lazy" src={images.home.sustainability} alt="" />
      <div className="shell">
        <p>Stylish Sustainability In Clothing Promotes Eco-Friendly Choices For A Greater Future</p>
        <Link className="home-link" to="/sustainability">Sustainability</Link>
      </div>
    </section>
  )
}
