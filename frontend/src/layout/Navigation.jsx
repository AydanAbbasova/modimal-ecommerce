import { images } from '../data/images'
import { Link } from 'react-router-dom'
import { menus, destination } from './menus'

function MenuLinks({ menu, links }) {
  return links.map(label => (
    menu.path === '/plus-size' && label === 'Tees'
      ? <a key={label} aria-disabled="true" title="No Tees category is available">{label}</a>
      : <Link key={label} to={destination(menu, label)}>{label}</Link>
  ))
}

function Dropdown({ menu }) {
  return (
    <div className="dropdown">
      <div className="shell">
        {Object.entries(menu.groups).map(([title, links]) => (
          <section key={title}>
            <Link to={menu.path}>{title}</Link>
            <MenuLinks menu={menu} links={links} />
          </section>
        ))}
        <div className={'previews ' + menu.path.slice(1)}>
          {menu.photos.map(([file, label]) => (
            <Link key={file} to={destination(menu, file === 'fabric' ? 'Materials' : label)}
              aria-label={file === 'fabric' ? 'Materials' : label || menu.label}>
              <img src={images.navigation[file]} alt="" />
              {label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

export function Navigation({ active, setActive }) {
  return (
    <nav className="desktop-nav" aria-label="Main" onMouseLeave={event => {
        if (!event.currentTarget.querySelector(':focus-visible')) setActive(null)
      }}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setActive(null)
      }}>
      {menus.map(menu => (
        <div key={menu.path} onMouseEnter={() => setActive(menu.groups ? menu.path : null)}>
          {menu.groups ? (
            <button aria-expanded={active === menu.path}
              onClick={event => {
                if (event.detail === 0 && active === menu.path) setActive(null)
                else setActive(menu.path)
              }}>
              {menu.label}
            </button>
          ) : <Link to={menu.path}>{menu.label}</Link>}
          {active === menu.path && <Dropdown menu={menu} />}
        </div>
      ))}
    </nav>
  )
}

export function MobileNavigation({ signedIn }) {
  return (
    <nav className="mobile-nav" aria-label="Mobile">
      {menus.map(menu => (
        <details key={menu.path} open={['/new-in', '/sustainability'].includes(menu.path)}>
          <summary>{menu.label}</summary>
          {menu.groups
            ? <MenuLinks menu={menu} links={Object.values(menu.groups)[0]} />
            : <Link to={menu.path}>{menu.label}</Link>}
        </details>
      ))}
      <div className="account-links">
        <Link to={signedIn ? '/account' : '/login'}>
          <img src="/ui/person.svg" alt="" />{signedIn ? 'My Account' : 'Log In'}
        </Link>
        {!signedIn && <Link to="/register">Create Account</Link>}
      </div>
    </nav>
  )
}
