import Combos from '../components/Combos.jsx'
import { activeCoupons } from '../lib/shop.js'
import { inr } from '../lib/format.js'
import { toast } from '../lib/toast.js'
import useTitle from '../lib/useTitle.js'

const conditions = c => c.type === 'percent' && c.max ? `You save at most ${inr(c.max)}.` : 'Apply it in your cart.'

const copy = code => (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject(new Error('no clipboard')))
  .then(() => toast(`Code ${code} copied ✓`), () => toast(`Please type the code ${code} in your cart`))

export default function Offers() {
  useTitle('Offers & coupons')
  return (
    <div className="wrap">
      <div className="page-h"><h1>Offers &amp; coupons</h1><p style={{ color: 'var(--mute)' }}>Copy a code and apply it in your cart</p></div>
      <div style={{ marginTop: 14 }}>
        {activeCoupons().map(c => (
          <div className="offer" key={c.code}>
            <div className="code">{c.code}</div>
            <div><h3>{c.desc}</h3><p>{conditions(c)}</p></div>
            <button className="btn sm" onClick={() => copy(c.code)}>Copy code</button>
          </div>
        ))}
      </div>
      <div className="sec-h" style={{ marginTop: 30 }}><h2>Combo packs</h2></div>
      <div style={{ paddingBottom: 30 }}><Combos pictures /></div>
    </div>
  )
}
