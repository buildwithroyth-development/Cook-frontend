import { useState } from 'react'
import { Link } from 'react-router-dom'
import Combos from '../components/Combos.jsx'
import { COMBOS } from '../data/catalog.js'
import { activeCoupons, applyCoupon, totals } from '../lib/shop.js'
import { useStored, EMPTY_LIST } from '../lib/store.js'
import { inr } from '../lib/format.js'
import { toast } from '../lib/toast.js'
import useTitle from '../lib/useTitle.js'
import Deco from '../components/Deco.jsx'

const copyText = code => (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject(new Error('no clipboard')))

function Coupon({ coupon, subtotal, applied, ordered }) {
  const [copied, setCopied] = useState(false)
  const { code, type, value, min, max, desc, firstOrderOnly } = coupon
  const short = min - subtotal
  const used = firstOrderOnly && ordered

  const copy = () => copyText(code).then(
    () => { setCopied(true); setTimeout(() => setCopied(false), 2000) },
    () => toast(`Please type the code ${code} in your cart`),
  )

  return (
    <article className="cpn">
      <div className="cpn-off">
        <b>{type === 'percent' ? `${value}%` : type === 'flat' ? inr(value) : 'Free'}</b>
        <span>{type === 'ship' ? 'delivery' : 'off'}</span>
      </div>
      <div className="cpn-body">
        <h3>{desc}</h3>
        {type === 'percent' && max && <p>You save at most {inr(max)}.</p>}
        {firstOrderOnly && <p>For your first order only.</p>}
        <button type="button" className="cpn-code" onClick={copy} aria-label={`Copy code ${code}`}>
          <b>{code}</b>
          <span aria-live="polite">{copied ? 'Copied ✓' : 'Copy'}</span>
        </button>
        {used ? (
          <p className="cpn-state">You have already placed your first order</p>
        ) : applied === code && subtotal > 0 && short <= 0 ? (
          <p className="cpn-state ok">Applied to your cart ✓ <Link to="/cart">View cart</Link></p>
        ) : subtotal > 0 && short <= 0 ? (
          <p className="cpn-state ok">Your cart qualifies <button type="button" className="btn sm" onClick={() => applyCoupon(code)}>Apply</button></p>
        ) : (
          <div className="cpn-state">
            {subtotal > 0 ? `Add ${inr(short)} more to use it` : min > 0 ? `For orders above ${inr(min)}` : 'Add something to your cart to use it'}
            {subtotal > 0 && <span className="cpn-meter"><i style={{ width: `${(subtotal / min) * 100}%` }} /></span>}
          </div>
        )}
      </div>
    </article>
  )
}

export default function Offers() {
  useTitle('Offers & combos')
  useStored('cart', EMPTY_LIST)
  const applied = useStored('coupon', null)
  const user = useStored('user', null)
  const ordered = useStored('hasOrdered', false) && Boolean(user)
  const { goods } = totals() // after combo savings, which is what coupons count
  const coupons = activeCoupons()
  return (
    <div className="page-dc has-dc">
    <Deco set="offers" />
    <div className="wrap offers">
      <header className="offers-head">
        <p className="kicker">Save a little</p>
        <h1>Offers &amp; combos</h1>
        <p>Use a coupon in your cart{COMBOS.length > 0 && ', or take a combo pack at a lower price'}.</p>
      </header>

      {coupons.length > 0 && (
        <section aria-labelledby="cpH">
          <h2 id="cpH">Coupons</h2>
          <div className="cpns">
            {coupons.map(c => <Coupon key={c.code} coupon={c} subtotal={goods} applied={applied} ordered={ordered} />)}
          </div>
        </section>
      )}

      {(COMBOS.length > 0 || !coupons.length) && <section aria-labelledby="cbH">
        <h2 id="cbH">Combo packs</h2>
        <Combos />
      </section>}
    </div>
    </div>
  )
}
