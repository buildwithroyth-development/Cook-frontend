import Icon from './Icon.jsx'
import { applyCoupon, removeCoupon, totals } from '../lib/shop.js'
import { useStored } from '../lib/store.js'
import { inr } from '../lib/format.js'

export default function CouponForm({ code, setCode, ghost = false }) {
  const applied = useStored('coupon', null)
  if (applied) {
    const { disc, note } = totals()
    return (
      <div className={'cpn-on' + (note ? ' wait' : '')} role="status">
        <div>
          <b>{note ? `${applied} not applied yet` : <><Icon name="check" size={18} /> {applied} applied</>}</b>
          <span>{note || (disc ? `You save ${inr(disc)}` : 'Delivery is free')}</span>
        </div>
        <button type="button" onClick={() => { removeCoupon(); setCode('') }}>Remove</button>
      </div>
    )
  }
  return (
    <form className="coupon" onSubmit={e => { e.preventDefault(); applyCoupon(code) }}>
      <input placeholder="Enter code" aria-label="Coupon code" value={code} onChange={e => setCode(e.target.value)} />
      <button className={'btn sm' + (ghost ? ' ghost' : '')}>Apply</button>
    </form>
  )
}
