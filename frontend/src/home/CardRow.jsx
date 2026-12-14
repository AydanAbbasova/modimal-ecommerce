import { Children, useState } from 'react'

export default function CardRow({ label, children, step = 2 }) {
  const [active, setActive] = useState(0)
  const pages = 1 + Math.ceil((Children.count(children) - 2) / step)

  function onScroll({ currentTarget: row }) {
    const distance = row.scrollWidth - row.clientWidth
    setActive(distance ? Math.round(row.scrollLeft / distance * (pages - 1)) : 0)
  }

  return (
    <>
      <div className="card-row" aria-label={label} role="group" onScroll={onScroll} tabIndex={0}>
        {children}
      </div>
      {pages > 1 && (
        <div className="row-dots" aria-hidden="true">
          {Array.from({ length: pages }, (_, i) => (
            <span key={i} className={i === active ? 'current' : ''} />
          ))}
        </div>
      )}
    </>
  )
}
