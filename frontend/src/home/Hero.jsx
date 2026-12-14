import { images } from '../data/images'
import { Link } from 'react-router-dom'

export default function Hero() {
  return (
    <section className="hero">
      <img src={images.home.hero} alt="" fetchPriority="high" />
      <div className="shell">
        <h1>Elegance In Simplicity,<br />Earth’s Harmony</h1>
        <Link className="home-link" to="/new-in">New In</Link>
      </div>
    </section>
  )
}
