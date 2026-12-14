import { images } from '../data/images'
import { useState } from 'react'
import content from './materials.json'

function FabricPhoto({ fabric, mobile }) {
  const layers = mobile ? fabric.mobile : fabric.desktop
  const width = Math.max(...layers.map(layer => layer.x + (layer.rotate ? 0 : layer.width)))
  return <svg viewBox={'0 0 ' + width + ' ' + layers[0].height} aria-hidden="true">
    {layers.map(({ width, height, x, rotate, gradient, crop, stop }, index) => {
      const id = fabric.title + index
      const [left, top, w, h] = crop || [0, 0, width, height]
      return <g key={id} transform={'translate(' + x + ' 0)' + (rotate ? ' rotate(90)' : '')}>
        <svg width={width} height={height} overflow="hidden">
          <image href={images.materials[fabric.images[index]]} x={left} y={top} width={w} height={h}
            preserveAspectRatio={crop ? 'none' : 'xMidYMid slice'} />
          <linearGradient id={id} y1="50%" y2="50%" gradientTransform={'matrix(' + gradient.join(' ') + ')'}>
            <stop stopColor="#fffefe" stopOpacity=".2" />
            <stop offset={stop} stopColor="#fdfdfd" stopOpacity="0" />
          </linearGradient>
          <rect width={width} height={height} fill={'url(#' + id + ')'} />
        </svg>
      </g>
    })}
  </svg>
}

function Fabric({ fabric, mobile }) {
  const [open, setOpen] = useState(fabric.title === 'Wool')
  return <article>
    <h2>{fabric.title}</h2>
    <FabricPhoto fabric={fabric} mobile={mobile} />
    <p id={fabric.title} className={open ? '' : 'short'}>{fabric.body}{mobile && fabric.mobileEnding}</p>
    {mobile && <button aria-expanded={open} aria-controls={fabric.title} onClick={() => setOpen(!open)}>
      {open ? 'Read Less' : 'Read More'}
    </button>}
  </article>
}

export default function Materials({ mobile }) {
  return <>
    <section className="materials-intro"><h1>{content.title}</h1><p>{content.intro}</p></section>
    <section className="fabrics">
      {content.fabrics.map(fabric => <Fabric key={fabric.title} fabric={fabric} mobile={mobile} />)}
    </section>
    <p>{content.closing}</p>
    <p>{content.tracking}</p>
  </>
}
