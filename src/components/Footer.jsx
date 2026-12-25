import { Link } from 'react-router-dom'
import { CONTENT, LOGO } from '../data/catalog.js'
import { categories } from '../lib/categories.js'
import { IMG } from '../lib/images.js'
import { telHref } from '../lib/format.js'
import Icon from './Icon.jsx'
import WhatsAppIcon from './WhatsAppIcon.jsx'

export default function Footer() {
  const { contact } = CONTENT
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr-main">
          <div className="ftr-brand">
            <Link className="ftr-logo" to="/"><img src={IMG(LOGO)} alt="" />Cook with Sangeetha Masala</Link>
            <div className="ftr-phone">
              <a className="ftr-call" href={telHref(contact.phone)}><Icon name="phone" size={18} /> {contact.phone}</a>
              <a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={20} /> WhatsApp</a>
            </div>
            <p className="ftr-where"><a href={`mailto:${contact.email}`}>{contact.email}</a><br />{contact.address}</p>
          </div>

          <nav className="ftr-links" aria-label="Shop by category">
            <h3>Shop</h3>
            <ul>
              {categories().map(c => <li key={c.slug}><Link to={`/shop?c=${c.slug}`}>{c.name}</Link></li>)}
              <li><Link to="/offers">Offers</Link></li>
            </ul>
          </nav>
          <nav className="ftr-links" aria-label="Help">
            <h3>Help</h3>
            <ul>
              <li><Link to="/orders">My orders</Link></li>
              <li><Link to="/wishlist">Wishlist</Link></li>
              <li><Link to="/about#faq">FAQ</Link></li>
              <li><Link to="/about#contact">Contact us</Link></li>
              <li><Link to="/policies#terms">Terms</Link></li>
              <li><Link to="/policies#privacy">Privacy</Link></li>
              <li><Link to="/policies#returns">Returns</Link></li>
            </ul>
          </nav>
        </div>

        <div className="ftr-base">
          <small>© 2026 Cook with Sangeetha Masala</small>
          <button type="button" className="ftr-top-b" onClick={() => window.scrollTo(0, 0)}>Back to top <Icon name="chevron" size={16} /></button>
        </div>
      </div>
    </footer>
  )
}
