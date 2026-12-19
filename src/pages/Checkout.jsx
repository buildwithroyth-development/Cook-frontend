import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import CouponForm from '../components/CouponForm.jsx'
import { cartLines, totals, finalizeOrder, newOrderId, FREE_ABOVE, EXPRESS_FEE } from '../lib/shop.js'
import { useStored, get, set, EMPTY_LIST } from '../lib/store.js'
import { inr, today } from '../lib/format.js'
import { toast } from '../lib/toast.js'
import useTitle from '../lib/useTitle.js'

const PAYMENTS = [
  ['UPI', 'UPI (GPay, PhonePe, Paytm)', 'Pay securely through our payment gateway'],
  ['Card', 'Credit / Debit card', 'Visa, Mastercard, RuPay'],
  ['COD', 'Cash on delivery', 'Pay when your order arrives'],
]

function Option({ name, checked, onChange, title, note }) {
  return (
    <label className={'opt' + (checked ? ' on' : '')}>
      <input type="radio" name={name} checked={checked} onChange={onChange} />
      <div><b>{title}</b><small>{note}</small></div>
    </label>
  )
}

export default function Checkout() {
  useTitle('Checkout')
  const navigate = useNavigate()
  const user = useStored('user', null)
  const saved = useStored('addresses', EMPTY_LIST)
  useStored('cart', EMPTY_LIST)
  const applied = useStored('coupon', null)
  // checked only on arrival: placing an order empties the cart while this page is still mounted
  const [emptyOnArrival] = useState(() => !cartLines().length)

  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [guestVerified, setGuestVerified] = useState(false)
  const [form, setForm] = useState(() => ({ name: get('user', null)?.name || '', email: get('user', null)?.email || '', line: '', city: '', state: 'Karnataka', pin: '' }))
  const [express, setExpress] = useState(false)
  const [pay, setPay] = useState('UPI')
  const [code, setCode] = useState(applied || '')

  if (emptyOnArrival) return <Navigate to="/cart" replace />

  const verified = Boolean(user) || guestVerified
  const t = totals({ express })
  const field = key => ({ value: form[key], onChange: e => setForm({ ...form, [key]: e.target.value }) })

  const sendOtp = () => {
    if (!/^\d{10}$/.test(phone)) return toast('Enter a valid 10-digit mobile number')
    setOtpSent(true)
    toast('OTP sent (demo: 123456)')
  }
  const verifyOtp = () => {
    if (otp !== '123456') return toast('Wrong OTP. Demo OTP is 123456')
    setGuestVerified(true)
    toast('Mobile verified ✓')
  }
  const fillSaved = e => {
    const a = saved[e.target.value]
    if (a) setForm({ ...form, name: a.name, line: a.line, city: a.city, state: a.state, pin: a.pin })
  }
  const place = () => {
    if (!verified) return toast('Please verify your mobile number with OTP')
    const f = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]))
    if (!f.name || !f.line || !f.city || !/^\d{6}$/.test(f.pin)) return toast('Please complete the address (6-digit pincode)')
    const order = {
      id: newOrderId(), date: today(), status: 'Pending', name: f.name, phone: user?.phone || phone, email: f.email,
      addr: `${f.line}, ${f.city}, ${f.state} ${f.pin}`, pay, express,
      items: t.L.map(x => ({ id: x.id, v: x.v, q: x.q, price: x.price })), total: t.total, ship: t.ship, disc: t.disc, coupon: t.coupon,
    }
    if (pay === 'COD') {
      finalizeOrder({ ...order, status: 'Confirmed' })
      navigate('/order-confirmation/' + order.id, { replace: true })
    } else {
      set('pending', order)
      navigate('/payment')
    }
  }

  return (
    <div className="wrap">
      <div className="page-h"><h1>Checkout</h1></div>
      <div className="two">
        <div>
          <div className="box">
            <h3><span className="stepno">1</span>Contact</h3>
            {user ? <p>Logged in as <b>{user.name}</b> (+91 {user.phone}) ✓</p> : (
              <>
                <p style={{ color: 'var(--mute)', marginBottom: 10 }}>Checking out as guest. <Link to="/login?next=/checkout" style={{ color: 'var(--maroon)', fontWeight: 600 }}>Login instead</Link></p>
                <div className="fg">
                  <div><label className="l" htmlFor="gph">Mobile number</label><input id="gph" maxLength="10" inputMode="numeric" placeholder="10-digit mobile" disabled={verified} value={phone} onChange={e => { setPhone(e.target.value.trim()); setOtpSent(false) }} /></div>
                  <div><label className="l">&nbsp;</label>{verified ? <span className="green"><b>✓ Verified</b></span> : <button className="btn sm" onClick={sendOtp}>{otpSent ? 'Resend OTP' : 'Send OTP'}</button>}</div>
                  {otpSent && !verified && (
                    <>
                      <div><label className="l" htmlFor="gotp">Enter OTP</label><input id="gotp" maxLength="6" inputMode="numeric" placeholder="123456" value={otp} onChange={e => setOtp(e.target.value)} /></div>
                      <div><label className="l">&nbsp;</label><button className="btn sm alt" onClick={verifyOtp}>Verify</button></div>
                    </>
                  )}
                </div>
                <p className="demo">Demo OTP: 123456</p>
              </>
            )}
          </div>

          <div className="box">
            <h3><span className="stepno">2</span>Delivery address</h3>
            {saved.length > 0 && (
              <div style={{ marginBottom: 10 }}>
                <label className="l" htmlFor="sv">Use a saved address</label>
                <select id="sv" defaultValue="" onChange={fillSaved}><option value="">Select…</option>{saved.map((a, i) => <option key={i} value={i}>{a.name}, {a.line}, {a.city}</option>)}</select>
              </div>
            )}
            <div className="fg">
              <div><label className="l" htmlFor="nm">Full name</label><input id="nm" {...field('name')} /></div>
              <div><label className="l" htmlFor="em">Email (for order updates)</label><input id="em" type="email" {...field('email')} /></div>
              <div className="full"><label className="l" htmlFor="ln">Address</label><input id="ln" placeholder="House no., street, area" {...field('line')} /></div>
              <div><label className="l" htmlFor="ct">City</label><input id="ct" {...field('city')} /></div>
              <div><label className="l" htmlFor="st">State</label><input id="st" {...field('state')} /></div>
              <div><label className="l" htmlFor="pin">Pincode</label><input id="pin" maxLength="6" inputMode="numeric" {...field('pin')} /></div>
            </div>
          </div>

          <div className="box">
            <h3><span className="stepno">3</span>Delivery option</h3>
            <Option name="d" checked={!express} onChange={() => setExpress(false)} title="Standard delivery" note={`3–5 working days · ${t.sub >= FREE_ABOVE ? 'Free' : '₹50'}`} />
            <Option name="d" checked={express} onChange={() => setExpress(true)} title="Express delivery" note={`1–2 working days · extra ₹${EXPRESS_FEE}`} />
          </div>

          <div className="box">
            <h3><span className="stepno">4</span>Payment method</h3>
            {PAYMENTS.map(([key, title, note]) => <Option key={key} name="p" checked={pay === key} onChange={() => setPay(key)} title={title} note={note} />)}
          </div>
        </div>

        <div className="box sum">
          <h3>Order summary</h3>
          {t.L.map(x => <div key={x.id + ':' + x.v} style={{ fontSize: '.92rem' }}><span>{x.p.name} ({x.variant.w}) × {x.q}</span><span>{inr(x.price * x.q)}</span></div>)}
          <div style={{ borderTop: '1px solid var(--line)', marginTop: 8 }}><span>Subtotal</span><span>{inr(t.sub)}</span></div>
          {t.disc > 0 && <div className="green"><span>Coupon ({t.coupon})</span><span>− {inr(t.disc)}</span></div>}
          <div><span>Delivery</span><span>{t.ship ? inr(t.ship) : <span className="green">FREE</span>}</span></div>
          <div className="tot"><span>Total</span><span>{inr(t.total)}</span></div>
          <CouponForm code={code} setCode={setCode} ghost />
          {t.note && <p className="demo">{t.note}</p>}
          <button className="btn block" onClick={place}>{pay === 'COD' ? 'Place order' : `Pay ${inr(t.total)}`}</button>
          <p className="meta" style={{ marginTop: 8 }}>By placing the order you accept our <Link to="/policies#terms" style={{ textDecoration: 'underline' }}>terms</Link>.</p>
        </div>
      </div>
    </div>
  )
}
