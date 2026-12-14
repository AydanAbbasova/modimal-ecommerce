import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate, useLocation } from 'react-router-dom'
import { logout, verifySession } from '../store/authSlice'

export function ProtectedRoute({ children }) {
  const user = useSelector(state => state.auth.user)
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return children
}

export default function Account() {
  const user = useSelector(state => state.auth.user)
  const dispatch = useDispatch()
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    if (status !== 'loading') return
    const controller = new AbortController()
    // Skip the discarded StrictMode mount before issuing a profile request.
    queueMicrotask(async () => {
      if (controller.signal.aborted) return
      try {
        await dispatch(verifySession(controller.signal))
        if (!controller.signal.aborted) setStatus('ready')
      } catch (error) {
        if (!controller.signal.aborted) setStatus(error.response?.status === 403 ? 'denied' : 'error')
      }
    })
    return () => controller.abort()
  }, [dispatch, status])

  return (
    <section className="shell customer-profile">
      <h1>My Account</h1>
      {status === 'loading' && <p role="status">Loading account…</p>}
      {status === 'ready' && user && <dl>
        <dt>Name</dt><dd>{user.name}</dd>
        <dt>Email</dt><dd>{user.email}</dd>
      </dl>}
      {status === 'denied' && <p role="alert">Access to this account is restricted.</p>}
      {status === 'error' && <p role="alert">Unable to load your account. <button onClick={() => setStatus('loading')}>Retry</button></p>}
      <button className="auth-submit" onClick={() => dispatch(logout())}>Log Out</button>
    </section>
  )
}
