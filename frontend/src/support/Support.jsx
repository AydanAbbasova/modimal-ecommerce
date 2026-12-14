import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import ContactForm from './ContactForm'
import content from './content.json'
import './support.css'

const smallScreen = window.matchMedia('(max-width: 760px)')
const email = 'hello@modimal.com'

function Accordion({ title, initial, icon, children, anchor }) {
  const [open, setOpen] = useState(initial)
  const id = useId()
  return <section id={anchor} className="support-row">
    <h2>
      <button aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {icon && <img src={icon} alt="" />}
        {title}
      </button>
    </h2>
    <div id={id} hidden={!open}>{children}</div>
  </section>
}

function Questions({ mobile, shipping }) {
  return content.questions.map(({ question, answer, mobileAnswer }, index) => {
    const text = mobile && mobileAnswer ? mobileAnswer : answer
    const [before, after] = text.split('Customer Service Team')
    return <Accordion key={question} anchor={index === 1 ? 'shipping' : undefined} title={question} initial={shipping ? index === 1 || index === 3 : index === 0 || index === 5}>
      <p>{before}{after !== undefined && <><Link to="/contact">Customer Service Team</Link>{after}</>}</p>
    </Accordion>
  })
}

function WriteUs() {
  const dialog = useRef(null)
  return <>
    <button className="write-opener" aria-haspopup="dialog" onClick={() => dialog.current.showModal()}>
      <img src="/ui/support-email.svg" alt="" />Write Us
      <img src="/ui/support-right.svg" alt="" />
    </button>
    <dialog className="write-sheet" ref={dialog} aria-label="Write Us">
      <button className="dismiss-write" aria-label="Close" onClick={() => dialog.current.close()}>
        <img src="/ui/close.svg" alt="" />
      </button>
      <ContactForm mobile />
    </dialog>
  </>
}

function Contact({ mobile }) {
  return <>
    <p className="contact-intro">{content.intro}</p>
    {mobile ? <WriteUs /> : <ContactForm />}
    <div className="contact-methods">
      {content.methods.map(({ title, description, label }, index) => {
        const icon = ['/ui/support-chat.svg', '/ui/support-phone.svg', mobile ? '/ui/support-email.svg' : '/ui/support-mail.svg'][index]
        const body = <>
          <p>{description}</p>
          {index === 0
            ? <button disabled title="Live chat is unavailable">{label}</button>
            : <a href={index === 1 ? 'tel:' + label.replace(/[()\-]/g, '') : 'mailto:' + email}>{label}</a>}
        </>
        return mobile
          ? <Accordion key={title} title={title} icon={icon} initial={index === 0}>{body}</Accordion>
          : <section key={title}><img src={icon} alt="" /><h2>{title}</h2>{body}</section>
      })}
    </div>
  </>
}

export default function Support({ contact = false }) {
  const [mobile, setMobile] = useState(smallScreen.matches)
  const { key, hash } = useLocation()
  const title = contact ? 'Contact Us' : 'FAQs'
  useEffect(() => {
    const update = () => setMobile(smallScreen.matches)
    smallScreen.addEventListener('change', update)
    return () => smallScreen.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    if (!contact && hash === '#shipping') {
      const section = document.getElementById('shipping')
      section?.querySelector('button')?.focus({ preventScroll: true })
      section?.scrollIntoView({ block: 'start' })
    } else window.scrollTo(0, 0)
  }, [key, contact, hash])
  return <section className={'shell support ' + (contact ? 'contact' : 'faqs')}>
    <nav aria-label="Breadcrumb"><Link to="/">Home</Link> / <span aria-current="page">{title}</span></nav>
    <h1>{title}</h1>
    {contact ? <Contact mobile={mobile} /> : <Questions key={key} mobile={mobile} shipping={hash === '#shipping'} />}
  </section>
}
