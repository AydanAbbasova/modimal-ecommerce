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

function Preview({ labels }) {
  return labels.map(label => <span className="preview-field" key={label}>{label}</span>)
}

export function Information({ user }) {
  return <>
    <label>Contact<input name="email" type="email" readOnly value={user.email || ''} /></label>
    <label className="preview-option"><input disabled type="checkbox" />Email Me With News And Offers</label>
    <h2>Shipping Address</h2>
    <div className="address-preview">
      <Preview labels={['Country/Region', 'First Name', 'Last Name', 'Company (Optional)', 'Address',
        'Apartment, Suite, Etc. (Optional)', 'Postal Code', 'City', 'Phone']} />
    </div>
    <label className="preview-option"><input disabled type="checkbox" />Save This Information For Next Time</label>
    <p>Demo only. Address fields are inactive. No shipping details are collected.</p>
  </>
}

export function Shipping({ user, change }) {
  return <section className="shipping-preview">
    <p>Contact <span>{user.email}</span><button type="button" onClick={change}>Change</button></p>
    <p>Ship To <span>Unavailable in demo</span></p>
    <h2>Shipping Method</h2>
    <p>Shipping options, rates and delivery dates are unavailable in this demo.</p>
  </section>
}

export function Payment({ user }) {
  return <div className="payment-preview">
    <section>
      <h2>Billing Address</h2>
      <label><input type="radio" disabled />Same As Shipping Address</label>
      <label><input type="radio" disabled />Use A Different Billing Address</label>
      <Preview labels={[user.name || 'Name', user.email || 'Email', 'Country', 'Address Line 1', 'Address Line 2',
        'City / Suburb', 'Zip / Postcode', 'Phone']} />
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
