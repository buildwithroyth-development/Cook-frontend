import { Link, useNavigate } from 'react-router-dom'
import { finalizeOrder } from '../lib/shop.js'
import { get } from '../lib/store.js'
import useTitle from '../lib/useTitle.js'

export default function PaymentFailed() {
  useTitle('Payment failed')
  const navigate = useNavigate()
  const cod = () => {
    const order = get('pending', null)
    if (!order) return navigate('/cart')
    finalizeOrder({ ...order, pay: 'COD', status: 'Confirmed' })
    navigate('/order-confirmation/' + order.id, { replace: true })
  }
  return (
    <div className="wrap">
      <div className="ok bad">
        <div className="big">❌</div>
        <h1>Payment failed</h1>
        <p style={{ color: 'var(--mute)' }}>Don't worry — no money was taken, and your cart is safe.</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 20 }}>
          <Link className="btn" to="/payment">Retry payment</Link>
          <button className="btn alt" onClick={cod}>Switch to cash on delivery</button>
          <Link className="btn ghost" to="/cart">Back to cart</Link>
        </div>
      </div>
    </div>
  )
}
