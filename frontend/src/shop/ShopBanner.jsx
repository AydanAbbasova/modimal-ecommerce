import { images } from '../data/images'
import { useState } from 'react'

export default function ShopBanner({ plusSize }) {
  const [frame, setFrame] = useState(0)

  return (
    <div className="shop-banner">
      <picture className="shop-crop">
        {plusSize && <source media="(min-width: 601px)" srcSet={images.shop['plus-size']} />}
        <img className={frame ? 'alternate' : ''} src={images.shop['shop-banner']} alt="" />
      </picture>
      <div className="banner-dots">
        {[0, 1].map(index => (
          <button key={index} type="button" aria-pressed={frame === index}
            aria-label={'Banner ' + (index + 1)} onClick={() => setFrame(index)} />
        ))}
      </div>
    </div>
  )
}
