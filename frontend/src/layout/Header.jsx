import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, NavLink } from 'react-router-dom'
import '@fontsource-variable/league-spartan'
import { Navigation, MobileNavigation } from './Navigation'
import './header.css'

export function Logo() {
  return (
    <Link className="brand" to="/">
      <strong>modimal<picture>
        <source media="(max-width: 1050px)" srcSet="/ui/mobile-mark.svg" />
        <img src="/ui/mark.svg" alt="" />
      </picture></strong>
      <span>women clothing</span>
    </Link>
  )
}

export default function Header({ onSearch, searching, openBag }) {
  const user = useSelector(state => state.auth.user)
  const [active, setActive] = useState(null)
  const mobileOpen = active === 'mobile'

  useEffect(() => {
    if (!active) return
    function dismiss(event) {
      if (event.key === 'Escape') {
        document.querySelector('.site-header button[aria-expanded=true]')?.focus()
        setActive(null)
      } else if (event.type === 'pointerdown' && !event.target.closest('.site-header')) {
        setActive(null)
      }
    }
    const mobile = window.matchMedia('(max-width: 1050px)')
    const close = () => setActive(null)
    mobile.addEventListener('change', close)
    document.addEventListener('keydown', dismiss)
    document.addEventListener('pointerdown', dismiss)
    return () => {
      mobile.removeEventListener('change', close)
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('pointerdown', dismiss)
    }
  }, [active])

  return (
    <header className="site-header">
      <div className="shipping">Enjoy Free Shipping On All Orders</div>
      <div className="shell toolbar">
        <Logo />
        <Navigation active={active} setActive={setActive} />
        <button className="toggle" aria-label="Menu" aria-expanded={mobileOpen}
          onClick={() => setActive(mobileOpen ? null : 'mobile')}>
          <img src={mobileOpen ? '/ui/close.svg' : '/ui/menu.svg'} alt="" />
        </button>
        <button className="search-toggle" aria-expanded={searching} onClick={() => {
          setActive(null)
          onSearch()
        }}><img src="/ui/search.svg" alt="Search" /></button>
        <NavLink className="account" to={user ? '/account' : '/login'}>
          <img src="/ui/person.svg" alt={user ? 'My Account' : 'Account'} />
        </NavLink>
        <NavLink className="wishlist" to="/wishlist">
          <picture>
            <source media="(max-width: 1050px)" srcSet="/ui/mobile-heart.svg" />
            <img src="/ui/heart.svg" alt="Wishlist" />
          </picture>
        </NavLink>
        <button className="bag-toggle" aria-haspopup="dialog" onClick={() => {
          setActive(null)
          openBag()
        }}><img src="/ui/bag.svg" alt="Shopping bag" /></button>
      </div>
      {mobileOpen && <MobileNavigation signedIn={Boolean(user)} />}
    </header>
  )
}
