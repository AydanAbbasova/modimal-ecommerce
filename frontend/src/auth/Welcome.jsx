import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Home from '../home/Home'

export default function Welcome() {
  const dialog = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    dialog.current.showModal()
    window.scrollTo(0, 0)
  }, [])

  function dismiss() {
    navigate('/', { replace: true })
    requestAnimationFrame(() => document.querySelector('.brand')?.focus())
  }

  return <>
    <Home />
    <dialog ref={dialog} className="welcome" aria-labelledby="welcome-title" onCancel={dismiss}>
      <button className="welcome-close" onClick={dismiss} aria-label="Close">
        <img src="/ui/close.svg" alt="" />
      </button>
      <h1 id="welcome-title">Welcome To Modimal</h1>
      <p>Elegance In Simplicity, Earth’s Harmony</p>
      <strong>Is It Your First Experience On Modimal?</strong>
      <button className="auth-submit" disabled title="No style destination is available">Create Your Own Style</button>
    </dialog>
  </>
}
