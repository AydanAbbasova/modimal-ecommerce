import { useRef, useState } from 'react'
import { imageUrl } from '../api/products'

export default function Gallery({ images, name }) {
  const [index, setIndex] = useState(0)
  const thumbs = useRef(null)
  const touch = useRef(null)

  function select(next) {
    if (next < 0 || next >= images.length) return
    setIndex(next)
    const row = thumbs.current
    const item = row.children[next]
    row.scrollTop = item.offsetTop - (row.clientHeight - item.clientHeight) / 2
  }

  return (
    <div className="gallery" role="group" tabIndex={0} aria-label="Product images" onKeyDown={event => {
      if (['ArrowLeft', 'ArrowRight'].includes(event.key)) {
        event.preventDefault()
        select(index + (event.key === 'ArrowLeft' ? -1 : 1))
      }
    }}>
      <div className="thumbnails" ref={thumbs}>
        {images.map((src, i) => (
          <button key={i} aria-label={'View image ' + (i + 1)} aria-pressed={index === i}
            onClick={() => select(i)}>
            <img src={imageUrl(src)} alt="" />
          </button>
        ))}
      </div>
      <div className="gallery-controls">
        <button aria-label="Previous image" disabled={!index} onClick={() => select(index - 1)}>
          <img src="/ui/up.svg" alt="" />
        </button>
        <button aria-label="Next image" disabled={index === images.length - 1} onClick={() => select(index + 1)}>
          <img src="/ui/down.svg" alt="" />
        </button>
      </div>
      <img className="main-photo" src={imageUrl(images[index])}
        alt={name + ' — ' + (index + 1) + ' / ' + images.length}
        onTouchStart={event => { touch.current = event.touches[0] }}
        onTouchCancel={() => { touch.current = null }}
        onTouchEnd={event => {
          if (!touch.current) return
          const end = event.changedTouches[0]
          const distance = touch.current.clientX - end.clientX
          if (Math.abs(distance) > Math.max(40, Math.abs(touch.current.clientY - end.clientY))) {
            select(index + Math.sign(distance))
          }
          touch.current = null
        }} />
    </div>
  )
}
