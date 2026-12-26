import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import CouponForm from '../components/CouponForm.jsx'
import GoodToKnow from '../components/GoodToKnow.jsx'
import EmailCodeForm from '../components/EmailCodeForm.jsx'
import Field from '../components/Field.jsx'
import Icon from '../components/Icon.jsx'
import { STATES, mobile, useForm } from '../lib/form.js'
import { SHOP } from '../data/catalog.js'
import { api } from '../lib/api.js'
import { orderPlaced } from '../lib/orders.js'
import { cartLines, totals } from '../lib/shop.js'
import { useStored, get, set, EMPTY_LIST } from '../lib/store.js'
import { inr } from '../lib/format.js'
import { toast } from '../lib/toast.js'
import useTitle from '../lib/useTitle.js'

function Option({ name, checked, onChange, title, note }) {
  return (
    <label className={'opt' + (checked ? ' on' : '')}>
      <input type="radio" name={name} checked={checked} onChange={onChange} />
      <div><b>{title}</b><small>{note}</small></div>
    </label>
  )
}

const blank = user => ({ name: user?.name || '', phone: user?.phone || '', line: '', city: '', state: 'Karnataka', pin: '' })
const ADDRESS = ['name', 'line', 'city', 'pin', 'state']

function Title({ step, title, note }) {
  return <header><b className="step-n" aria-hidden="true">{step}</b><div><h2>{title}</h2><p>{note}</p></div></header>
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

  const { form, bind, check, reset, clean } = useForm(blank(get('user', null)))
  const [picked, setPicked] = useState(null) // a saved address id, or 'new'
  const [failed, setFailed] = useState('')
  const [asked, setAsked] = useState(false) // the order button has been pressed once
  const online = SHOP.payment !== 'off'
  const [chosen, setPay] = useState(online ? 'Online' : 'COD')
  // the admin can switch cash off (or online payment can stop) while this page is open
  const pay = chosen === 'COD' && !SHOP.cod ? 'Online' : chosen === 'Online' && !online ? 'COD' : chosen
  const [code, setCode] = useState(applied || '')
  const [busy, setBusy] = useState(false)

  if (emptyOnArrival) return <Navigate to="/cart" replace />

  const t = totals()
  // the first saved address is chosen until the shopper picks another
  const chosenAddress = picked === 'new' ? null : saved.find(a => a.id === picked) || saved[0] || null

  const signedIn = ({ user: u }) => {
    reset({ ...clean, name: clean.name || u.name || '', phone: clean.phone || u.phone || '' })
    setFailed('')
    toast('Signed in ✓')
  }

  const place = async e => {
    e.preventDefault()
    setFailed('')
    setAsked(true)
    if (!user) {
      document.getElementById('contact').scrollIntoView({ block: 'center' })
      document.getElementById('em-login')?.focus({ preventScroll: true })
      return setFailed('Please sign in with your email first (step 1)')
    }
    const data = check(chosenAddress ? ['phone'] : [...ADDRESS, 'phone'])
    if (!data) return
    if (!data.phone) return form.current.elements.phone.focus()
    const { name, line, city, state, pin } = chosenAddress || data
    setBusy(true)
    try {
      const result = await api('/shop/orders', {
        method: 'POST',
        body: {
          items: t.L.map(x => ({ id: x.id, w: x.variant.w, q: x.q })),
          coupon: t.coupon || '',
          pay,
          phone: data.phone,
          address: { name, line, city, state, pin },
        },
      })
      if (result.order) return orderPlaced(result.order, navigate)
      set('pending', result.checkout)
      navigate('/payment')
    } catch (err) {
      setFailed(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="wrap acc ck">
      <div className="page-h"><h1>Checkout</h1></div>
      <div className="two">
        <div>
          <section className="card" id="contact">
            <Title step="1" title="Contact" note={user ? 'Order updates are emailed to you.' : 'We email you a code. No password needed.'} />
            {user
              ? <p className="who"><Icon name="check" size={20} /><span>Signed in as <b>{user.name || user.email}</b>{user.name && <> ({user.email})</>}</span></p>
              : <EmailCodeForm onDone={signedIn} />}
          </section>

          <form className="card" id="ck" ref={form} onSubmit={place} noValidate>
            <Title step="2" title="Delivery address" note="Where should we send it?" />
            {saved.length > 0 && (
              <div className="picks" role="radiogroup" aria-label="Delivery address">
                {saved.map(a => <Option key={a.id} name="addr" checked={chosenAddress?.id === a.id} onChange={() => setPicked(a.id)} title={a.name} note={`${a.line}, ${a.city}, ${a.state} – ${a.pin}`} />)}
                <Option name="addr" checked={!chosenAddress} onChange={() => setPicked('new')} title="Send to a different address" note="Type a new one below" />
              </div>
            )}
            <div className="fg">
              {!chosenAddress && <>
                <Field wide label="Name of the person receiving" autoComplete="name" maxLength="80" {...bind('name')} />
                <Field wide label="House number, street, area" autoComplete="street-address" maxLength="200" {...bind('line')} />
                <Field label="City" autoComplete="address-level2" maxLength="60" {...bind('city')} />
                <Field label="Pincode" autoComplete="postal-code" inputMode="numeric" maxLength="6" {...bind('pin', v => v.replace(/\D/g, ''))} />
                <Field wide label="State" autoComplete="address-level1" options={STATES} {...bind('state')} />
              </>}
              <Field wide label="Mobile number" hint="we call this for the delivery" prefix="+91" type="tel" autoComplete="tel-national" inputMode="numeric" placeholder="10 digits" {...bind('phone', mobile)} error={bind('phone').error || (asked && !clean.phone ? 'Enter your mobile number' : '')} />
            </div>
            {!chosenAddress && <p className="meta keep">The address is saved to your account for next time.</p>}
          </form>

          <section className="card">
            <Title step="3" title="Payment" note="How would you like to pay?" />
            {online && <Option name="p" checked={pay === 'Online'} onChange={() => setPay('Online')} title="Pay online" note="UPI (GPay, PhonePe, Paytm), cards and netbanking, through Razorpay" />}
            {SHOP.cod && <Option name="p" checked={pay === 'COD'} onChange={() => setPay('COD')} title="Cash on delivery" note="Pay when your order arrives" />}
          </section>
        </div>

        <div className="box sum">
          <h3>Order summary</h3>
          {t.L.map(x => <div key={x.id + ':' + x.v} style={{ fontSize: '.92rem' }}><span>{x.p.name} ({x.variant.w}) × {x.q}</span><span>{inr(x.price * x.q)}</span></div>)}
          <div style={{ borderTop: '1px solid var(--line)', marginTop: 8 }}><span>Subtotal</span><span>{inr(t.sub)}</span></div>
          {t.combos.map(c => <div className="green" key={c.id}><span>{c.name}{c.q > 1 ? ` × ${c.q}` : ''} saving</span><span>− {inr(c.saving)}</span></div>)}
          {t.disc > 0 && <div className="green"><span>Coupon ({t.coupon})</span><span>− {inr(t.disc)}</span></div>}
          <div><span>Delivery</span><span>{t.ship ? inr(t.ship) : <span className="green">FREE</span>}</span></div>
          {t.toFree > 0 && <p className="freeship">Add {inr(t.toFree)} more for free delivery</p>}
          <div className="tot"><span>Total</span><span>{inr(t.total)}</span></div>
          <CouponForm code={code} setCode={setCode} ghost />
          {failed && <p className="failed" role="alert">{failed}</p>}
          <button className="btn block place" type="submit" form="ck" disabled={busy}>{busy ? 'Placing your order…' : pay === 'COD' ? 'Place order' : `Pay ${inr(t.total)}`}</button>
          <p className="meta" style={{ marginTop: 8 }}>By placing the order you accept our <Link to="/policies#terms" style={{ textDecoration: 'underline' }}>terms</Link>. Prices and stock are confirmed when you place the order.</p>
          <GoodToKnow />
        </div>
      </div>
    </div>
  )
}
