import { Link, useParams } from 'react-router-dom'
import ProductImage from '../components/ProductImage.jsx'
import Icon from '../components/Icon.jsx'
import Deco from '../components/Deco.jsx'
import GoodToKnow from '../components/GoodToKnow.jsx'
import WhatsAppIcon from '../components/WhatsAppIcon.jsx'
import { IMG } from '../lib/images.js'
import { telHref } from '../lib/format.js'
import { CONTENT, DELIVERY_DAYS } from '../data/catalog.js'
import { PAY_LABEL, isPaid } from '../lib/orders.js'
import { prod } from '../lib/shop.js'
import { get } from '../lib/store.js'
import useApi from '../lib/useApi.js'
import { inr } from '../lib/format.js'
import useTitle from '../lib/useTitle.js'

const eta = (date, express) => new Date(Date.parse(date + 'T00:00:00') + (express ? DELIVERY_DAYS.express : DELIVERY_DAYS.standard) * 864e5)
  .toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

export default function OrderConfirmation() {
  useTitle('Order confirmed')
  const { id } = useParams()
  const last = get('lastOrder', null)
  const fresh = last?.id === id ? last : null
  const { data, loading } = useApi(fresh ? null : '/me/orders/' + encodeURIComponent(id))
  const order = fresh || data

  if (!order) {
    if (loading) return <div className="wrap"><p style={{ padding: '40px 0', color: 'var(--mute)' }}>Loading your order…</p></div>
    return <div className="wrap"><div className="empty" style={{ margin: '30px 0' }}><h3>Order not found</h3><p>Sign in with the email you ordered with to see it.</p><Link className="btn" style={{ marginTop: 14 }} to="/orders">My orders</Link></div></div>
  }

  return (
    <div className="has-dc">
    <Deco set="order" />
    <div className="wrap conf">
      <div className="conf-h">
        <img className="conf-seed l" src={IMG('local/seeds2.webp')} alt="" aria-hidden="true" />
        <img className="conf-seed r" src={IMG('local/seeds1.webp')} alt="" aria-hidden="true" />
        <span className="conf-tick"><Icon name="check" size={30} /></span>
        <h1>Order confirmed</h1>
        <p>Thank you, {order.name}. We have emailed the details to <b>{order.email}</b>.</p>
      </div>

      <dl className="conf-facts">
        <div><Icon name="jar" size={20} /><dt>Order number</dt><dd>#{order.id}</dd></div>
        <div><Icon name="calendar" size={20} /><dt>Expected by</dt><dd>{eta(order.date, order.express)}</dd></div>
        <div><Icon name="wallet" size={20} /><dt>Payment</dt><dd>{isPaid(order) ? `Paid by ${PAY_LABEL[order.pay] || order.pay}` : 'Cash on delivery'}</dd></div>
      </dl>

      <section className="conf-card" aria-label="Items">
        <ul>
          {order.lines.map(l => {
            const p = prod(l.pid)
            return (
              <li key={l.pid + ':' + l.w}>
                <span className="conf-pic">{p && <ProductImage product={p} />}</span>
                <span><b>{l.product}</b><small>{l.w} × {l.q}</small></span>
                <b>{inr(l.price * l.q)}</b>
              </li>
            )
          })}
        </ul>
        <div className="sum">
          <div><span>Subtotal</span><span>{inr(order.sub)}</span></div>
          {order.combos?.map(c => <div className="green" key={c.id}><span>{c.name}{c.q > 1 ? ` × ${c.q}` : ''} saving</span><span>− {inr(c.saving)}</span></div>)}
          {order.disc > 0 && <div className="green"><span>Coupon {order.coupon}</span><span>− {inr(order.disc)}</span></div>}
          <div><span>Delivery</span><span>{order.ship ? inr(order.ship) : <span className="green">FREE</span>}</span></div>
          <div className="tot"><span>Total</span><span>{inr(order.total)}</span></div>
        </div>
      </section>

      <section className="conf-card conf-to">
        <h2>Delivering to</h2>
        <p><b>{order.name}</b> · +91 {order.phone}<br />{order.addr}</p>
      </section>

      <GoodToKnow />

      <section className="conf-help" aria-label="Help with this order">
        <p><b>Need help with this order?</b>We are a call or message away.</p>
        <div>
          <a href={telHref(CONTENT.contact.phone)}><Icon name="phone" size={18} /> Call</a>
          <a href={`https://wa.me/${CONTENT.contact.whatsapp}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={18} /> WhatsApp</a>
        </div>
      </section>

      <div className="conf-acts">
        <Link className="btn" to="/orders">View my orders</Link>
        <Link className="btn ghost" to="/shop?c=all">Continue shopping</Link>
      </div>
    </div>
    </div>
  )
}
