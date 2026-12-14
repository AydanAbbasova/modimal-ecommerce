import { images } from '../data/images'
import { Link } from 'react-router-dom'
import CardRow from './CardRow'

export const looks = {
  sunday: images.home.sunday,
  monday: images.home.monday,
  tuesday: images.home.tuesday,
  wednesday: images.home.wednesday,
  thursday: images.home.thursday,
}

export default function Modiweek() {
  return (
    <section className="shell modiweek">
      <h2>Modiweek</h2>
      <DayCards />
    </section>
  )
}

export function DayCards({ current }) {
  return (
    <CardRow label="Modiweek" step={1}>
      {Object.entries(looks).map(([day, photo]) => (
        <article key={day}>
          <Link to={'/modiweek/' + day} aria-current={current === day ? 'page' : undefined}>
            <img src={photo} alt="" />
            <span className="product-next">Next</span>
            <h3>{day}</h3>
          </Link>
          <button className="look-cart" disabled>Add To Cart</button>
          <button className="save-link" disabled aria-label={day + ' wishlist'} />
        </article>
      ))}
    </CardRow>
  )
}
