import { Link } from 'react-router-dom'
import './footer.css'

const groups = {
  'About Modimal': {
    Collection: '/collection',
    Sustainability: '/sustainability',
    'Privacy Policy': '/privacy',
    'Support System': '/support',
    'Terms & Condition': '/terms',
    'Copyright Notice': '/copyright',
  },
  'Help & Support': {
    'Orders & Shipping': '/shipping',
    'Returns & Refunds': '/returns',
    FAQs: '/faqs',
    'Contact Us': '/contact',
  },
  'Join Up': {
    'Modimal Club': '/club',
    Careers: '/careers',
    'Visit Us': '/visit',
  },
}

function Newsletter() {
  return (
    <section className="newsletter">
      <h2>Join Our Club, Get 15% Off For Your Birthday</h2>
      <div className="email-field">
        <input type="email" aria-label="Email" aria-describedby="newsletter-status" placeholder="Enter Your Email Address" />
        <button disabled title="Subscriptions are unavailable" aria-label="Subscribe"><img src="/ui/arrow.svg" alt="" /></button>
      </div>
      <span id="newsletter-status">Newsletter subscriptions are currently unavailable.</span>
      <label>
        <input type="checkbox" />
        By submitting your email, you agree to receive advertising emails from Modimal.
      </label>
    </section>
  )
}

export default function Footer({ inert }) {
  return (
    <footer className="site-footer" inert={inert}>
      <div className="shell">
        <Newsletter />
        <nav aria-label="Footer">
          {Object.entries(groups).map(([title, links]) => (
            <section key={title}>
              <h2>{title}</h2>
              {Object.entries(links).map(([label, path]) => (
                <Link key={path} to={path}>{label}</Link>
              ))}
            </section>
          ))}
        </nav>
        <div className="social" title="Social media links are unavailable">
          {['instagram', 'facebook', 'pinterest', 'tiktok'].map(name => (
            <img key={name} src={'/ui/' + name + '.svg'} alt={name} />
          ))}
        </div>
        <small><img src="/ui/copyright.svg" alt="©" />2023 Modimal. All Rights Reserved.</small>
        <button className="chat" disabled title="Live chat is unavailable" aria-label="Chat"><img src="/ui/chat.svg" alt="" /></button>
      </div>
    </footer>
  )
}
