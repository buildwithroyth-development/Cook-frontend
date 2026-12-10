import { Link, useNavigate } from 'react-router-dom'
import { cart, prod } from '../lib/shop.js'
import { downloadInvoice } from '../lib/invoice.js'
import { useStored, EMPTY_LIST } from '../lib/store.js'
import { inr } from '../lib/format.js'
import useTitle from '../lib/useTitle.js'

const describe = i => `${prod(i.id).name} (${prod(i.id).variants[i.v].w}) × ${i.q}`

export default function Orders() {
  useTitle('My orders')
  const navigate = useNavigate()
  const orders = useStored('orders', EMPTY_LIST)
  const reorder = order => {
    order.items.forEach(i => cart.add(i.id, i.v, i.q))
    navigate('/cart')
  }
  return (
    <div className="wrap">
      <div className="page-h"><h1>My orders</h1><p style={{ color: 'var(--mute)' }}>Download invoices or reorder</p></div>
      <div style={{ paddingBottom: 30 }}>
        {!orders.length && <div className="empty"><h3>No orders yet</h3><p>Your orders will appear here after you place one.</p><Link className="btn" style={{ marginTop: 14 }} to="/shop?c=all">Start shopping</Link></div>}
        {orders.map(o => (
          <div className="ord" key={o.id}>
            <div className="ord-h">
              <div><b>{o.id}</b> <span className="meta">· {o.date}</span></div>
              <div><span className={'status st-' + o.status}>{o.status}</span> <b style={{ marginLeft: 10 }}>{inr(o.total)}</b></div>
            </div>
            <p style={{ color: 'var(--mute)', fontSize: '.9rem' }}>{o.items.map(describe).join(', ')}</p>
            <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
              <button className="btn sm ghost" onClick={() => downloadInvoice(o)}>Download invoice</button>
              <button className="btn sm" onClick={() => reorder(o)}>Reorder</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
