import { Link, Navigate, useNavigate } from 'react-router-dom'
import { downloadInvoice } from '../lib/invoice.js'
import { statusClass } from '../lib/orders.js'
import { cart, fromLine, prod } from '../lib/shop.js'
import ProductImage from '../components/ProductImage.jsx'
import Icon from '../components/Icon.jsx'
import Deco from '../components/Deco.jsx'
import { useStored } from '../lib/store.js'
import useApi from '../lib/useApi.js'
import { inr } from '../lib/format.js'
import { toast } from '../lib/toast.js'
import useTitle from '../lib/useTitle.js'

const niceDate = d => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

export default function Orders() {
  useTitle('My orders')
  const navigate = useNavigate()
  const user = useStored('user', null)
  const { data: orders, error, loading } = useApi(user ? '/me/orders' : null)
  if (!user) return <Navigate to="/login?next=/orders" replace />

  const reorder = order => {
    const lines = order.lines.map(fromLine).filter(Boolean)
    if (!lines.length) return toast('These products are no longer sold')
    lines.forEach(l => cart.add(l.id, l.v, l.q, { quiet: true }))
    if (lines.length < order.lines.length) toast('Some items are no longer sold and were left out')
    navigate('/cart')
  }

  return (
    <div className="has-dc mo-page">
    <Deco set="order" />
    <div className="wrap myorders">
      <div className="mo-h"><h1>My orders</h1><p>Tap an order to see it</p></div>
      {loading && <p className="meta">Loading your orders…</p>}
      {error && <div className="empty"><h3>Could not load your orders</h3><p>{error}</p></div>}
      {orders && !orders.length && <div className="empty"><h3>No orders yet</h3><p>Your orders will appear here after you place one.</p><Link className="btn" style={{ marginTop: 14 }} to="/shop?c=all">Start shopping</Link></div>}
      {orders?.map(o => {
        const pics = o.lines.map(l => prod(l.pid)).filter(Boolean)
        const [first, ...rest] = o.lines
        return (
          <details className="ord" key={o.id}>
            <summary>
              <span className="ord-pic">{pics[0] && <ProductImage product={pics[0]} />}</span>
              <span className="ord-t">
                <b>{first?.product}{rest.length > 0 && <em> + {rest.length} more</em>}</b>
                <small>{niceDate(o.date)} · {inr(o.total)}</small>
                <span className={statusClass(o.status)}>{o.statusLabel}</span>
              </span>
              <Icon name="chevron" size={22} />
            </summary>
            <div className="ord-b">
              <ul>{o.lines.map((l, i) => <li key={i}><span>{l.product}, {l.w} × {l.q}</span><span>{inr(l.price * l.q)}</span></li>)}</ul>
              <div className="ord-acts">
                <button className="btn sm" onClick={() => reorder(o)}>Order again</button>
                <button className="btn sm ghost" onClick={() => downloadInvoice(o)}>Invoice</button>
              </div>
              <Link to={'/order-confirmation/' + o.id}>View details of order #{o.id}</Link>
            </div>
          </details>
        )
      })}
    </div>
    </div>
  )
}
