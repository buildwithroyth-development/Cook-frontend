import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CATS, DEF_CONTENT } from '../data/catalog.js'
import { toast } from '../lib/toast.js'
import { telHref } from '../lib/format.js'
import Icon from './Icon.jsx'

export default function Footer() {
  const [email, setEmail] = useState('')
  const { contact } = DEF_CONTENT
  const subscribe = e => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return toast('Please type a valid email address')
    setEmail('')
    toast('Thanks for subscribing ✓')
  }
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr-cta">
          <h3>Manakka manakka, from our kitchen to yours.</h3>
          <form className="news" onSubmit={subscribe} noValidate>
            <input type="email" aria-label="Email" placeholder="Your email for offers" value={email} onChange={e => setEmail(e.target.value)} />
            <button className="btn alt">Subscribe</button>
          </form>
        </div>
        <div className="ftr-top">
          <div className="ftr-brand"><h4>Cook with Sangeetha Masala</h4><p>Homestyle South Indian instant mixes, masalas, podis, malts and thokku, made in small batches in Bangalore.</p></div>
          <div><h4>Shop</h4>{CATS.slice(0, 7).map(c => <Link key={c.slug} to={`/shop?c=${c.slug}`}>{c.name}</Link>)}</div>
          <div><h4>Help</h4><Link to="/orders">My orders</Link><Link to="/offers">Deals &amp; coupons</Link><Link to="/about#faq">FAQ</Link><Link to="/about#contact">Contact us</Link><Link to="/wishlist">Wishlist</Link></div>
          <div>
            <h4>Policies</h4>
            <Link to="/policies#terms">Terms &amp; conditions</Link><Link to="/policies#privacy">Privacy policy</Link><Link to="/policies#shipping">Shipping &amp; delivery</Link><Link to="/policies#returns">Returns &amp; refunds</Link>
            <ul className="ct">
              <li><Icon name="phone" size={18} /><a href={telHref(contact.phone)}>{contact.phone}</a></li>
              <li><Icon name="mail" size={18} /><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
              <li><Icon name="pin" size={18} /><span>{contact.address}</span></li>
            </ul>
          </div>
        </div>
      </div>
      <small>© 2026 Cook with Sangeetha Masala · GST 29BQRPS5424E1ZC · FSSAI 11226333000163</small>
    </footer>
  )
}
