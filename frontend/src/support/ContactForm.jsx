import { useState } from 'react'
import content from './content.json'

const fields = [
  ['name', 'Full Name'],
  ['email', 'Email'],
  ['subject', 'Subject'],
  ['order', 'Order Number'],
  ['message', 'Message'],
]

export default function ContactForm({ mobile = false }) {
  const [errors, setErrors] = useState({})
  const [checked, setChecked] = useState(false)

  function validate(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const issues = {}
    for (const [name, label] of fields) {
      const value = data.get(name).trim()
      if (!value && name !== 'order') issues[name] = label + ' is required.'
      else if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        issues.email = 'Enter a valid email address.'
      }
    }
    if (!data.has('privacy')) issues.privacy = 'Please confirm the privacy policy.'
    const first = Object.keys(issues)[0]
    setErrors(issues)
    setChecked(!first)
    if (first) form.elements.namedItem(first).focus()
  }

  function edit(event) {
    setChecked(false)
    const { name } = event.target
    if (errors[name]) setErrors({ ...errors, [name]: undefined })
  }

  return <form className="contact-form" onSubmit={validate} onChange={edit} noValidate>
    <h2><img src="/ui/support-email.svg" alt="" />Write Us</h2>
    {!mobile && <h3>Your Information</h3>}
    {fields.map(([name, label]) => {
      const Field = name === 'message' ? 'textarea' : 'input'
      return <div key={name}>
        <Field name={name} aria-label={label} placeholder={label} required={name !== 'order'}
          type={name === 'email' ? 'email' : undefined}
          aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? name + '-error' : undefined} />
        {errors[name] && <small role="alert" id={name + '-error'}>{errors[name]}</small>}
      </div>
    })}
    <label>
      <input type="checkbox" name="privacy" required aria-invalid={Boolean(errors.privacy)}
        aria-describedby={errors.privacy ? 'privacy-error' : undefined} />
      {content.privacy}
    </label>
    {errors.privacy && <small role="alert" id="privacy-error">{errors.privacy}</small>}
    <button type="submit">Send</button>
    {checked && <p role="status">Online submission is unavailable. Your message has not been sent.</p>}
  </form>
}
