import Hero from './Hero'
import BestSellers from './BestSellers'
import Collection from './Collection'
import Modiweek from './Modiweek'
import Sustainability from './Sustainability'
import Follow from './Follow'
import './home.css'

export default function Home() {
  return (
    <div className="home">
      <Hero />
      <BestSellers />
      <Collection />
      <Modiweek />
      <Sustainability />
      <Follow />
    </div>
  )
}
