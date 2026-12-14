import { images } from '../data/images'
import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { authenticate } from '../api/auth'
import { startSession } from '../store/authSlice'
import Welcome from './Welcome'
import './auth.css'

function validate({ name, email, password }, register) {
  const errors = {}
  if (register && (name.length < 2 || name.length > 80)) errors.name = 'Enter a name of 2–80 characters.'
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address.'
  if (!password) errors.password = 'Enter your password.'
  else if (register && password.length < 8) errors.password = 'Use at least 8 characters.'
  else if (new TextEncoder().encode(password).length > 72) errors.password = 'Use at most 72 UTF-8 bytes.'
  return errors
}

const messages = {
  400: 'Check the information you entered.',
  401: 'Incorrect email or password.',
  403: 'Access to this service is restricted.',
  409: 'This email is already registered.',
  429: 'Too many attempts. Please try again later.',
}

export default function AuthForm({ register = false }) {
  const { user, expired } = useSelector(state => state.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [welcome, setWelcome] = useState(false)
  const { state } = useLocation()
  const request = useRef(null)
  const [visible, setVisible] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    window.scrollTo(0, 0)
    return () => request.current?.abort()
  }, [])

  if (user) {
    const from = state?.from
    const allowed = from === '/checkout' || from?.split('?')[0] === '/account'
    if (welcome && !allowed) return <Welcome />
    return <Navigate to={allowed ? from : '/account'} replace />
  }

  async function submit(event) {
    event.preventDefault()
    if (request.current) return
    const form = new FormData(event.currentTarget)
    const body = { email: form.get('email').trim().toLowerCase(), password: form.get('password') }
    if (register) body.name = [form.get('first').trim(), form.get('last').trim()].filter(Boolean).join(' ')
    const issues = validate(body, register)
    setErrors(issues)
    if (Object.keys(issues).length) {
      const first = Object.keys(issues)[0]
      event.currentTarget.elements.namedItem(first === 'name' ? 'first' : first).focus()
      return
    }
    const controller = new AbortController()
    request.current = controller
    setWelcome(false)
    setLoading(true)
    setVisible(false)
    try {
      const session = await authenticate(register, body, controller.signal)
      if (controller.signal.aborted) return
      if (register) {
        navigate('/login', { replace: true, state: { from: state?.from, registered: true } })
        return
      }
      setWelcome(true)
      dispatch(startSession(session))
    } catch (error) {
      if (!controller.signal.aborted) {
        setErrors({ form: messages[error.response?.status] || 'Unable to connect. Please try again.' })
      }
    } finally {
      request.current = null
      if (!controller.signal.aborted) setLoading(false)
    }
  }

  return (
    <section className={'shell auth-page ' + (register ? 'register' : 'login')}>
      <img className="auth-photo" src={images.auth.auth} alt="" />
      <form noValidate onSubmit={submit} aria-busy={loading}>
        <h1>{register ? 'Create Account' : 'Log In'}</h1>
        {state?.registered && !register && !expired && <p role="status">Account created. Please log in.</p>}
        {expired && !register && <p role="status">Your session has ended. Please log in again.</p>}
        <fieldset disabled={loading}>
          {register && <>
            <input aria-label="First Name" name="first" placeholder="First Name" autoComplete="given-name"
              aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'auth-name-error' : undefined} />
            <input aria-label="Last Name" name="last" placeholder="Last Name" autoComplete="family-name"
              aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'auth-name-error' : undefined} />
            {errors.name && <small id="auth-name-error" role="alert">{errors.name}</small>}
          </>}
          <input aria-label="Email" type="email" name="email" placeholder="Email" autoComplete="email"
            required aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'auth-email-error' : undefined} />
          {errors.email && <small id="auth-email-error" role="alert">{errors.email}</small>}
          <div className="password-field">
            <input aria-label="Password" name="password" placeholder="Password" type={visible ? 'text' : 'password'}
              required autoComplete={register ? 'new-password' : 'current-password'} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'auth-password-error' : undefined} />
            <button type="button" aria-pressed={visible} aria-label={visible ? 'Hide password' : 'Show password'}
              onClick={() => setVisible(!visible)}>
              {visible ? 'Hide' : <img src="/ui/visibility-off.svg" alt="" />}
            </button>
          </div>
          {errors.password && <small id="auth-password-error" role="alert">{errors.password}</small>}
        </fieldset>
        {!register && <button className="forgot" title="Password reset is unavailable" type="button" disabled>Forgot Your Password?</button>}
        {errors.form && <small role="alert">{errors.form}</small>}
        <button disabled={loading} className="auth-submit" type="submit">
          {loading ? 'Please wait…' : register ? 'Register Now' : 'Log In'}
        </button>
        <p className="switch-auth">
          {register ? 'Already Have An Account?' : 'New To Modimal?'}{' '}
          <Link to={register ? '/login' : '/register'} state={state}>{register ? 'Log In' : 'Create An Account'}</Link>
        </p>
        <div className="social-auth">
          Or
          <div>
            {['Apple', 'Google', 'Facebook'].map(provider => (
              <button key={provider} type="button" disabled title="Social sign-in is unavailable" aria-label={provider + ' sign-in unavailable'}>
                <img src={'/ui/' + (provider === 'Facebook' ? 'facebook-auth' : provider.toLowerCase()) + '.svg'} alt="" />
              </button>
            ))}
          </div>
        </div>
        {register && <p className="terms">By Clicking Register Now’’you Agree To <span>Terms&amp; Conditions</span> And <span>Privacy Policy.</span></p>}
      </form>
    </section>
  )
}
