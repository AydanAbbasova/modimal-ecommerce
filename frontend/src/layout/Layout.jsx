import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import SearchPanel from './SearchPanel'
import Header from './Header'
import Footer from './Footer'
import { BagPanel } from '../cart/ShoppingBag'
import './layout.css'

export default function Layout() {
  const location = useLocation()
  const navigate = useNavigate()
  const [panelKey, setPanelKey] = useState(null)
  const [bagOpen, setBagOpen] = useState(false)
  function openBag() {
    setPanelKey(null)
    setBagOpen(true)
  }
  const results = location.pathname === '/search'
  const open = results || panelKey === location.key
  const overlay = open && (!results || !new URLSearchParams(location.search).get('q')?.trim())
  useEffect(() => {
    setPanelKey(null)
    setBagOpen(false)
  }, [location.key])

  function close() {
    setPanelKey(null)
    if (results) navigate(location.state?.from || '/', { replace: true })
    requestAnimationFrame(() => document.querySelector('.search-toggle')?.focus())
  }
  return (
    <>
      <Header key={location.key} openBag={openBag} searching={open} onSearch={() => {
        if (open) close()
        else {
          window.scrollTo(0, 0)
          setPanelKey(location.key)
        }
      }} />
      {open && <SearchPanel results={results} close={close} />}
      <main inert={overlay}><Outlet context={{ openBag }} /></main>
      {bagOpen && <BagPanel close={() => setBagOpen(false)} />}
      <Footer inert={overlay} />
    </>
  )
}
