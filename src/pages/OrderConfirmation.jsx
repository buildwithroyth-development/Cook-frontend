import { Link, useParams } from 'react-router-dom'
import ProductImage from '../components/ProductImage.jsx'
import { prod } from '../lib/shop.js'
import { useStored, EMPTY_LIST } from '../lib/store.js'
import { inr } from '../lib/format.js'
import useTitle from '../lib/useTitle.js'

export default function OrderConfirmation() {
  useTitle('Order confirmed')
  const { id } = useParams()
  const order = useStored('orders', EMPTY_LIST).find(o => o.id === id)

  if (!order) return <div className="wrap"><div className="empty" style={{ margin: '30px 0' }}><h3>Order not found</h3><Link className="btn" style={{ marginTop: 14 }} to="/">Go home</Link></div></div>

  return (
    <div className="wrap">
      <div className="ok">
        <div className="big">✅</div>
        <h1>Thank you! Your order is confirmed</h1>
        <p>Order number <b>{order.id}</b></p>
        <p style={{ color: 'var(--mute)' }}>Payment: {order.pay === 'COD' ? 'Cash on delivery' : `Paid via ${order.pay}`}</p>
        <p className="demo" style={{ display: 'inline-block' }}>📧 Confirmation email and 💬 WhatsApp message sent (demo)</p>
      </div>
      <div className="two">
        <div className="box">
          <h3>Order summary</h3>
          {order.items.map(i => {
            const p = prod(i.id), v = p.variants[i.v]
            return (
              <div className="cartrow" key={i.id + ':' + i.v} style={{ gridTemplateColumns: '60px 1fr auto' }}>
                <div className="th" style={{ width: 60, height: 60 }}><ProductImage product={p} /></div>
                <div><b>{p.name}</b><div className="meta">{v.w} × {i.q}</div></div>
                <b>{inr(v.p * i.q)}</b>
              </div>
            )
          })}
          <div className="sum">
            {order.disc > 0 && <div className="green"><span>Discount</span><span>− {inr(order.disc)}</span></div>}
            <div className="tot"><span>Total</span><span>{inr(order.total)}</span></div>
          </div>
        </div>
        <div className="box">
          <h3>Delivering to</h3>
          <p><b>{order.name}</b><br />{order.addr}</p>
          <Link className="btn block" style={{ marginTop: 16 }} to="/orders">View my orders</Link>
          <Link className="btn ghost block" style={{ marginTop: 10 }} to="/shop?c=all">Continue shopping</Link>
        </div>
      </div>
    </div>
  )
}
