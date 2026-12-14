import { imageUrl } from '../api/products'
import { cents, money } from '../cart/CartItem'
import { canSubmit } from '../api/checkout'

export function OrderSummary({ rows }) {
  const subtotal = rows.reduce((sum, { line, product }) => sum + cents(product.finalPrice) * line.quantity, 0)
  const count = rows.reduce((sum, { line }) => sum + line.quantity, 0)
  return (
    <aside className="order-summary">
      <h2>Your Cart</h2>
      {rows.map(({ product, line }) => {
        const color = product.colorVariants.find(item => item.slug === product.defaultColor)
        return <article key={line.productId + line.size}>
          <img src={imageUrl(product.images[0])} alt="" />
          <div>
            <strong>{product.name}</strong>
            <span>Size: {line.size || '—'}</span>
            <span>Color: {color?.name || product.defaultColor}</span>
            <span>{product.price > product.finalPrice && <del>{money(cents(product.price))} </del>}
              {money(cents(product.finalPrice))} × {line.quantity}</span>
          </div>
          <strong>{money(cents(product.finalPrice) * line.quantity)}</strong>
        </article>
      })}
      <p>Subtotal ({count}) <span>{money(subtotal)}</span></p>
      <p>Order Total <strong>{money(subtotal)}</strong></p>
    </aside>
  )
}

const shippingFields = [
  ['country', 'Country/Region'], ['first', 'First Name'], ['last', 'Last Name'],
  ['company', 'Company (Optional)'], ['address', 'Address'],
  ['extra', 'Apartment, Suite, Etc. (Optional)'], ['zip', 'Postal Code'], ['city', 'City'], ['phone', 'Phone'],
]
const billingFields = [
  ['name', 'Name'], ['email', 'Email'], ['country', 'Country'], ['address', 'Address Line 1'],
  ['extra', 'Address Line 2'], ['city', 'City / Suburb'], ['zip', 'Zip / Postcode'], ['phone', 'Phone'],
]

function Field({ field, label, values, update, readOnly = false }) {
  const type = field === 'email' ? 'email' : field === 'phone' ? 'tel' : 'text'
  return <input className="preview-field" name={field} aria-label={label} placeholder={label}
    type={type} value={values[field] || ''} readOnly={readOnly} maxLength={120}
    required={!['extra', 'company'].includes(field)}
    onChange={event => update({ ...values, [field]: event.target.value })} />
}

export function Information({ address, update }) {
  return <>
    <label>Contact<Field field="email" label="Email" values={address} update={update} /></label>
    <label className="preview-option"><input disabled type="checkbox" />Email Me With News And Offers</label>
    <h2>Shipping Address</h2>
    <div className="address-preview">
      {shippingFields.map(([field, label]) =>
        <Field key={field} field={field} label={label} values={address} update={update} />)}
    </div>
    <label className="preview-option"><input disabled type="checkbox" />Save This Information For Next Time</label>
  </>
}

export function Shipping({ address, change }) {
  const destination = [address.first + ' ' + address.last, address.company, address.address,
    address.extra, address.city, address.zip, address.country, address.phone].filter(Boolean).join(', ')
  return <section className="shipping-preview">
    <p>Contact <span>{address.email}</span><button type="button" onClick={change}>Change</button></p>
    <p>Ship To <span>{destination}</span><button type="button" onClick={change}>Change</button></p>
    <h2>Shipping Method</h2>
    <p>Shipping options, rates and delivery dates are unavailable in this demo.</p>
  </section>
}

export function Payment({ address, billing, update, same, setSame }) {
  const values = same ? { ...address, name: address.first + ' ' + address.last } : billing
  return <div className="payment-preview">
    <section>
      <h2>Billing Address</h2>
      <label><input name="billing" type="radio" checked={same} onChange={() => setSame(true)} />Same As Shipping Address</label>
      <label><input name="billing" type="radio" checked={!same} onChange={() => setSame(false)} />Use A Different Billing Address</label>
      {billingFields.map(([field, label]) =>
        <Field key={field + same} field={field} label={label} values={values} update={update} readOnly={same} />)}
    </section>
    <section>
      <h2>Payment</h2>
      <p>Please Choose Your Payment Method</p>
      <strong>Demo only</strong>
      <div>Card Number <span className="preview-field">•••• •••• •••• ••••</span></div>
      <div>Expiry Date <span className="preview-field">Month</span><span className="preview-field">Year</span></div>
      <div>Security Code <span className="preview-field">•••</span></div>
      <p>{canSubmit ? 'Mock test only.' : 'Submission is disabled.'} No card details, payment or order will be processed.</p>
    </section>
  </div>
}
