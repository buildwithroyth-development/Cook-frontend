import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { finalizeOrder } from '../lib/shop.js'
import { get } from '../lib/store.js'
import { inr } from '../lib/format.js'
import useTitle from '../lib/useTitle.js'

export default function Payment() {
  useTitle('Secure payment')
  const navigate = useNavigate()
  const [order] = useState(() => get('pending', null))
  if (!order) return <Navigate to="/cart" replace />

  const pay = () => {
    finalizeOrder({ ...order, status: 'Confirmed', paid: true })
    navigate('/order-confirmation/' + order.id, { replace: true })
  }

  return (
    <div className="wrap">
      <div className="pay">
        <div className="pay-h">
          <div><b>Secure payment</b><div style={{ fontSize: '.8rem', opacity: .8 }}>Cook with Sangeetha</div></div>
          <div style={{ textAlign: 'right' }}><div style={{ fontSize: '.8rem', opacity: .8 }}>Amount</div><b style={{ fontSize: '1.4rem' }}>{inr(order.total)}</b></div>
        </div>
        <div className="pay-b">
          <p style={{ color: 'var(--mute)', marginBottom: 12 }}>Order {order.id} · Paying by <b>{order.pay}</b></p>
          {order.pay === 'UPI' ? <><label className="l">UPI ID</label><input defaultValue="demo@upi" /></> : (
            <>
              <label className="l">Card number</label><input defaultValue="4111 1111 1111 1111" />
              <div className="fg" style={{ marginTop: 10 }}><div><label className="l">Expiry</label><input defaultValue="12/30" /></div><div><label className="l">CVV</label><input defaultValue="123" type="password" /></div></div>
            </>
          )}
          <button className="btn block" style={{ marginTop: 18, background: '#0b2447' }} onClick={pay}>Pay {inr(order.total)}</button>
          <button className="btn ghost block" style={{ marginTop: 10, color: '#b32020', borderColor: '#b32020' }} onClick={() => navigate('/payment-failed')}>Simulate failed payment</button>
        </div>
      </div>
      <p className="demo" style={{ maxWidth: 480, margin: '0 auto 30px' }}>Demo payment screen. In the live site this is the payment provider's own page (for example Razorpay). No real payment is taken.</p>
    </div>
  )
}
