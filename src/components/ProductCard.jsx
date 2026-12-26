import { useContext, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductImage from './ProductImage.jsx'
import Icon from './Icon.jsx'
import { IMG, backImage } from '../lib/images.js'
import { QuickViewContext } from './quickViewContext.js'
import { cart, wish, stockOf, qtyInCart, category } from '../lib/shop.js'
import { useStored, EMPTY_LIST } from '../lib/store.js'
import { inr } from '../lib/format.js'
import { toast } from '../lib/toast.js'

/* Several weights: never guess one. The pop-up asks which, and the card says what is already in the cart. */
function PickWeight({ product: p }) {
  const quickView = useContext(QuickViewContext)
  useStored('cart', EMPTY_LIST)
  const soldOut = p.variants.every((_, i) => stockOf(p, i) <= 0)
  const have = p.variants.map((x, i) => [qtyInCart(p.id, i), x.w]).filter(([q]) => q)
  return (
    <span className="qc">
      <button type="button" className="btn sm" disabled={soldOut} onClick={() => quickView(p)}>{soldOut ? 'Out of stock' : 'Choose weight'}</button>
      {have.length > 0 && <small className="pc-have">In cart: {have.map(([q, w]) => `${q} × ${w}`).join(', ')}</small>}
    </span>
  )
}

function QtyControl({ product }) {
  useStored('cart', EMPTY_LIST)
  const q = qtyInCart(product.id), max = stockOf(product)
  if (max <= 0 && !q) return <span className="qc"><button className="btn sm" disabled>Out of stock</button></span>
  const step = d => {
    cart.set(product.id, 0, q + d)
    if (q + d <= 0) toast('Removed from cart')
  }
  return (
    <span className="qc">
      {q ? (
        <span className="step">
          <button type="button" aria-label="Remove one" onClick={() => step(-1)}>−</button>
          <b aria-live="polite">{q}</b>
          <button type="button" aria-label="Add one" onClick={() => cart.add(product.id, 0, 1, { quiet: true })} disabled={q >= max}>+</button>
        </span>
      ) : <button className="btn sm" onClick={() => cart.add(product.id)}>Add to cart</button>}
    </span>
  )
}

/* The image that replaces the pack while the mouse is over the card. */
function HoverImage({ product: p }) {
  const [failed, setFailed] = useState(null)
  const src = p.img2 && failed !== p.id ? IMG(p.img2) : backImage(p)
  return <img className="pc-alt" loading="lazy" alt="" aria-hidden="true" src={src} onError={() => setFailed(p.id)} />
}

export default function ProductCard({ product: p }) {
  const quickView = useContext(QuickViewContext)
  const liked = useStored('wish', EMPTY_LIST).includes(p.id)
  const v = p.variants[0], save = v.mrp ? v.mrp - v.p : 0
  const multi = p.variants.length > 1
  // the badge speaks for the scarcest weight, and names it when there is a choice
  const stocks = p.variants.map((x, i) => ({ w: x.w, n: stockOf(p, i) }))
  const low = stocks.reduce((a, b) => (b.n < a.n ? b : a))
  const badge = stocks.every(s => s.n <= 0) ? 'Sold out' : low.n > 10 ? ''
    : low.n <= 0 ? `${low.w} sold out` : `Only ${low.n} left${multi ? ` · ${low.w.replace(' ', '\u00a0')}` : ''}`
  return (
    <article className="pc">
      <div className="pc-top">
        <Link to={`/product/${p.id}`} className="pc-img"><ProductImage product={p} /><HoverImage product={p} /></Link>
        {badge && <span className="pc-few">{badge}</span>}
        <button type="button" className={'wish' + (liked ? ' on' : '')} onClick={() => wish.toggle(p.id)} title="Add to wishlist" aria-label={`Add ${p.name} to wishlist`} aria-pressed={liked}><Icon name="heart" size={20} /></button>
        <button type="button" className="pc-qv" onClick={() => quickView(p)} aria-label={`Quick view of ${p.name}`}>
          <Icon name="eye" size={16} />
          <span>Quick view</span>
        </button>
      </div>
      <span className="pc-ledge" aria-hidden="true" />
      <div className="pc-body">
        <p className="pc-cat">{category(p.cat)?.name}</p>
        <h3><Link to={`/product/${p.id}`}>{p.name}</Link></h3>
        <p className="pc-rate">{p.reviews ? <><i aria-hidden="true"><Icon name="star" size={15} fill="currentColor" /></i> {p.rating.toFixed(1)} <small>({p.reviews} review{p.reviews > 1 ? 's' : ''})</small></> : <small>{p.offerTag || 'Freshly made'}</small>}</p>
        <p className="pc-price"><b>{inr(v.p)}</b><span className="pc-w">{v.w}</span>{save > 0 && <><s>{inr(v.mrp)}</s><em>Save {inr(save)}</em></>}</p>
        {multi ? <PickWeight product={p} /> : <QtyControl product={p} />}
      </div>
    </article>
  )
}
