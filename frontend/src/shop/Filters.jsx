import { useEffect, useState } from 'react'
import { changeFilter, selectedFilters, values } from './filters'

export function Chips({ params, groups, onChange }) {
  const chips = selectedFilters(params, groups)
  if (!chips.length) return null
  return (
    <div className="filter-chips">
      {chips.map(({ key, value, label }) => (
        <button key={key + value} type="button" aria-label={'Remove ' + label}
          onClick={() => onChange(changeFilter(params, key, value))}>
          {label}<img src="/ui/remove-filter.svg" alt="" />
        </button>
      ))}
    </div>
  )
}

export default function Filters({ groups, params, apply, mobile, close, compact }) {
  const visibleGroups = compact ? groups.filter(group => !['category', 'price'].includes(group.key)) : groups
  const [draft, setDraft] = useState(params)
  useEffect(() => setDraft(params), [params])
  const min = draft.get('minPrice') || ''
  const max = draft.get('maxPrice') || ''
  const invalid = min && max && Number(min) > Number(max)
  const changed = draft.toString() !== params.toString()

  function updatePrice(key, value) {
    const next = new URLSearchParams(draft)
    if (value) next.set(key, value)
    else next.delete(key)
    setDraft(next)
  }

  function update(next) {
    setDraft(next)
    if (!mobile && (!next.size || !invalid)) apply(next)
  }

  const actions = (
    <div className="filter-actions">
      <button type="button" disabled={!draft.size && !params.size}
        onClick={() => update(new URLSearchParams())}>
        {mobile ? 'Clear Filter' : 'Clear All Filters'}
      </button>
      <button type="submit" disabled={Boolean(invalid) || (!mobile && !changed)}>
        {mobile || changed ? 'Apply Filter' : 'Applied Filters'}
      </button>
    </div>
  )

  return (
    <form className="shop-filters" onSubmit={event => {
      event.preventDefault()
      if (!invalid) apply(draft)
    }}>
      <h2>Filters</h2>
      {mobile && <button type="button" className="close-filters" onClick={close} aria-label="Close filters">
        <img src="/ui/close.svg" alt="" />
      </button>}
      <Chips params={draft} groups={groups} onChange={update} />
      {!mobile && (draft.size > 0 || params.size > 0) && actions}
      {visibleGroups.map(({ key, title, items, single, disabled }) => (
        <details key={key} className={'filter-' + key}>
          <summary>{title}</summary>
          <div className="filter-options">
            {items.map(item => {
              const value = item.slug || item.name
              const checked = values(draft, key).includes(value) ||
                (value === 'newest' && !draft.has('sort'))
              return (
                <label key={value}>
                  <input type="checkbox" name={key} value={value} checked={checked}
                    disabled={disabled || (!checked && item.count === 0)}
                    onChange={() => update(changeFilter(draft, key, value, single))} />
                  {item.hex && <span className="color-sample" style={{ backgroundColor: item.hex }} />}
                  {item.name}
                </label>
              )
            })}
            {disabled && <small>Fabric data is unavailable.</small>}
            {key === 'price' && <>
              <label>Min $
                <input type="number" min="0" max="100000" step="0.01" value={min}
                  onChange={event => updatePrice('minPrice', event.target.value)} />
              </label>
              <label>Max $
                <input type="number" min="0" max="100000" step="0.01" value={max}
                  onChange={event => updatePrice('maxPrice', event.target.value)} />
              </label>
              {invalid && <small role="alert">Minimum price exceeds maximum.</small>}
              {!mobile && <button type="submit" disabled={Boolean(invalid) || !changed}>Apply Price</button>}
            </>}
          </div>
        </details>
      ))}
      {mobile && actions}
    </form>
  )
}
