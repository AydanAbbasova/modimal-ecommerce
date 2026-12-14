import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, Navigate } from 'react-router-dom'
import { Logo } from '../layout/Header'
import { checkout } from '../store/authSlice'
import { clearCart } from '../store/cartSlice'
import { reviewCart, canSubmit } from '../api/checkout'
import { cents, money } from '../cart/CartItem'
import { Information, Shipping, Payment, OrderSummary } from './Steps'
import './checkout.css'

const steps = ['Cart', 'Info', 'Shipping', 'Payment']
const errors = {
  400: 'Check your cart details.',
  403: 'Checkout is unavailable for this account.',
  404: 'A product is no longer available.',
  409: 'Stock or checkout details changed. Review your cart.',
  429: 'Too many requests. Please wait before retrying.',
  503: 'Checkout service unavailable. Please try again later.',
}

function Result({ receipt, rows, error, retry }) {
  const title = useRef(null)
  useEffect(() => { title.current.focus() }, [])
  return (
    <main className="checkout-result">
      <Logo />
      <img width="65" src={'/ui/checkout-' + (receipt ? 'success' : 'error') + '.svg'} alt="" />
      <h1 ref={title} tabIndex={-1}>{receipt ? 'Payment Successful' : 'Sorry, Payment Failed'}</h1>
      <p>Demo only. No order or payment was made.</p>
      {receipt ? <>
        <p>Thank you for choosing Modimal.</p>
        <p>Demo payment ID: {receipt.paymentId}</p>
        {rows.map(({ line, product }) => <div key={line.productId + line.size}>
          {product.name} {line.size} × {line.quantity}
        </div>)}
        <strong>Total {money(cents(receipt.total))}</strong>
        <Link className="checkout-action" to="/collection">Continue Shopping</Link>
        <Link to="/">Home</Link>
      </> : <>
        <p role="alert">{error}</p>
        <button className="checkout-action" onClick={retry}>Try Again</button>
        <Link to="/shopping-bag">Return To Cart</Link>
      </>}
    </main>
  )
}

export default function Checkout() {
  const lines = useSelector(state => state.cart)
  const user = useSelector(state => state.auth.user)
  const [receipt, setReceipt] = useState(null)
  if (receipt) return <Result {...receipt} />
  if (!lines.length) return <Navigate replace to="/shopping-bag" />
  if (!user) return <Navigate replace to="/login" state={{ from: '/checkout' }} />
  return <Flow key={JSON.stringify(lines)} lines={lines} user={user} confirm={setReceipt} />
}

function validateField(input) {
  const value = input.value.trim()
  let error = ''
  if (input.required && !value) error = 'This field is required.'
  else if (input.type === 'email' && (input.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) {
    error = 'Enter a valid email address.'
  } else if (input.type === 'tel' && (!/^\+?[\d ()-]+$/.test(value) || !/^\d{7,15}$/.test(value.replace(/\D/g, '')))) {
    error = 'Enter a phone number with 7 to 15 digits.'
  }
  input.setCustomValidity(error)
  input.setAttribute('aria-invalid', String(Boolean(error)))
}

function Flow({ lines, user, confirm }) {
  const dispatch = useDispatch()
  const [step, setStep] = useState(1)
  const [address, setAddress] = useState({ email: user.email })
  const [billing, setBilling] = useState({ email: user.email, name: user.name })
  const [same, setSame] = useState(true)
  const [rows, setRows] = useState([])
  const [busy, setBusy] = useState(true)
  const [warning, setWarning] = useState('')
  const [failure, setFailure] = useState('')
  const [attempt, setAttempt] = useState(0)
  const formRef = useRef(null)
  const request = useRef(null)
  const locked = useRef(false)
  const [key] = useState(() => crypto.randomUUID())

  useEffect(() => {
    const controller = new AbortController()
    request.current = controller
    reviewCart(lines, controller.signal).then(items => {
      if (!controller.signal.aborted) setRows(items)
    }).catch(error => {
      if (!controller.signal.aborted) setWarning(errors[error.response?.status] || 'Unable to verify cart. Check stock and size.')
    }).finally(() => {
      if (!controller.signal.aborted) setBusy(false)
    })
    return () => request.current.abort()
  }, [lines, attempt])

  useEffect(() => {
    window.scrollTo(0, 0)
    formRef.current?.focus({ preventScroll: true })
  }, [step, failure])

  function go(next) {
    setStep(next)
    setWarning('')
    setFailure('')
  }

  async function next(event) {
    event.preventDefault()
    if (locked.current || busy || (step === 3 && !canSubmit)) return
    const form = event.currentTarget
    form.querySelectorAll('input.preview-field:not([readonly])').forEach(validateField)
    if (!form.reportValidity()) return
    locked.current = true
    setBusy(true)
    setWarning('')
    const { signal } = request.current
    let submitting = false
    try {
      const fresh = await reviewCart(lines, signal)
      if (signal.aborted) return
      setRows(fresh)
      if (fresh.some(({ product }, i) => product.finalPrice !== rows[i].product.finalPrice)) {
        go(1)
        setWarning('Prices changed. Review your updated cart before continuing.')
      } else if (step < 3) go(step + 1)
      else {
        submitting = true
        const receipt = await dispatch(checkout(lines, key, signal))
        if (signal.aborted) return
        const expected = fresh.reduce((sum, { product, line }) =>
          sum + cents(product.finalPrice) * line.quantity, 0)
        if (receipt.total !== expected / 100) throw new Error('Unconfirmed checkout amount')
        confirm({ receipt, rows: fresh })
        dispatch(clearCart())
      }
    } catch (error) {
      if (signal.aborted) return
      const message = errors[error.response?.status]
      if (submitting) setFailure(message || 'Result unconfirmed. Your cart has been kept.')
      else {
        setRows([])
        setWarning(message || 'Unable to verify cart. Check stock and size.')
      }
    } finally {
      locked.current = false
      if (!signal.aborted) setBusy(false)
    }
  }

  if (failure) return <Result error={failure} retry={() => go(1)} />
  return (
    <main className={'checkout shell step-' + step}>
      <header>
        <Logo />
        <nav aria-label="Checkout progress">
          <Link to="/shopping-bag">Cart</Link>
          {steps.slice(1).map((name, i) => <button key={name} disabled={busy || i + 1 >= step}
            aria-current={step === i + 1 ? 'step' : undefined} onClick={() => go(i + 1)}>{name}</button>)}
        </nav>
      </header>
      {step !== 3 && rows.length > 0 && <OrderSummary rows={rows} />}
      <form ref={formRef} tabIndex={-1} aria-label={steps[step]} onSubmit={next} noValidate autoComplete="off" aria-busy={busy}
        onBlur={event => {
          if (event.target.matches('input.preview-field:not([readonly])')) validateField(event.target)
        }}
        onInput={event => {
          if (event.target.getAttribute('aria-invalid') === 'true') validateField(event.target)
        }}>
        {!!rows.length && <>
          {step === 1 && <Information address={address} update={setAddress} />}
          {step === 2 && <Shipping address={address} change={() => go(1)} />}
          {step === 3 && <Payment address={address} billing={billing} update={setBilling}
            same={same} setSame={setSame} />}
        </>}
        {warning && <p role="alert">{warning}</p>}
        {busy && <p role="status">Checking demo checkout…</p>}
        <div className="checkout-controls">
          {step === 1 ? <Link to="/shopping-bag">Return To Cart</Link> :
            <button type="button" disabled={busy} onClick={() => go(step - 1)}>Return To {step === 2 ? 'Information' : 'Shipping'}</button>}
          {rows.length ? <button className="checkout-action" disabled={busy || (step === 3 && !canSubmit)}>
            {['', 'Continue To Shipping', 'Continue To Payment', 'Pay And Place Order (Demo)'][step]}
          </button> : !busy && <button type="button" className="checkout-action" onClick={() => {
            setWarning('')
            setBusy(true)
            setAttempt(attempt + 1)
          }}>Retry</button>}
        </div>
      </form>
    </main>
  )
}
