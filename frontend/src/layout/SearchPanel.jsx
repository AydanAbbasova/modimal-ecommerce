import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import './search.css'

export default function SearchPanel({ results, close }) {
  const location = useLocation()
  const navigate = useNavigate()
  const input = useRef(null)
  const current = results ? new URLSearchParams(location.search).get('q') || '' : ''
  const [value, setValue] = useState(current)
  const term = value.trim()
  const overlay = !current.trim()

  useEffect(() => setValue(current), [current])

  useEffect(() => {
    function escape(event) {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) close()
    }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [close])

  useEffect(() => {
    if (term === current) return
    const timer = setTimeout(() => {
      const from = results ? location.state?.from : location.pathname + location.search
      navigate(term ? '/search?' + new URLSearchParams({ q: term }) : '/search', {
        replace: results, state: { from },
      })
    }, term ? 300 : 0)
    return () => clearTimeout(timer)
  }, [term, current, navigate, location, results])

  return (
    <div className={overlay ? 'search-panel' : 'search-results-bar'}>
      {overlay && <div className="search-shade" onClick={close} />}
      <div className="search-bar">
        <div className="shell search-box" role="search">
          <img src="/ui/search.svg" alt="" />
          <input ref={input} autoFocus aria-label="Search products" placeholder="Search"
            value={value} maxLength={200} onChange={event => setValue(event.target.value)} />
          {value && <button aria-label="Clear search" onClick={() => {
            setValue('')
            input.current.focus()
          }}><img src="/ui/close.svg" alt="" /></button>}
        </div>
      </div>
    </div>
  )
}
