import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import ProductImage from '../components/ProductImage.jsx'
import Icon from '../components/Icon.jsx'
import { IMG } from '../lib/images.js'
import { PRODUCTS } from '../data/catalog.js'
import { api } from '../lib/api.js'
import useApi from '../lib/useApi.js'
import { cart, wish, prod, category, stockOf, qtyInCart } from '../lib/shop.js'
import { useStored, EMPTY_LIST } from '../lib/store.js'
import { inr, stars } from '../lib/format.js'
import { toast } from '../lib/toast.js'
import useTitle from '../lib/useTitle.js'

function Reviews({ productId, count }) {
  const user = useStored('user', null)
  const { data, loading, error } = useApi('/shop/products/' + encodeURIComponent(productId) + '/reviews')
  const [mine, setMine] = useState(null)
  const [form, setForm] = useState({ s: '5', t: '' })
  const [busy, setBusy] = useState(false)
  const field = key => ({ value: form[key], onChange: e => setForm({ ...form, [key]: e.target.value }) })
  const all = mine ? [mine, ...(data || []).filter(r => r.name !== mine.name)] : data || []
  const submit = async () => {
    if (form.t.trim().length < 3) return toast('Please write a few words about the product')
    setBusy(true)
    try {
      setMine(await api('/me/reviews', { method: 'POST', body: { productId, rating: Number(form.s), text: form.t.trim() } }))
      setForm({ s: '5', t: '' })
      toast('Thanks for your review!')
    } catch (err) {
      toast(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      {loading && <p style={{ color: 'var(--mute)' }}>Loading reviews…</p>}
      {error && <p style={{ color: 'var(--mute)' }}>Reviews could not be loaded.</p>}
      {!loading && !all.length && !error && <p style={{ color: 'var(--mute)' }}>No reviews yet{count ? '' : '. Be the first to review it after you order'}.</p>}
      {all.map((r, i) => <div className="rev" key={r.name + i}><b>{r.name}</b> <span className="stars">{stars(r.rating)}</span> <span className="meta">{r.date}</span><p>{r.text}</p></div>)}
      <h4 style={{ margin: '18px 0 8px', color: 'var(--green2)' }}>Write a review</h4>
      {!user ? (
        <p style={{ color: 'var(--mute)' }}><Link to={'/login?next=/product/' + productId} style={{ color: 'var(--maroon)', fontWeight: 600 }}>Sign in</Link> to review a product you have ordered.</p>
      ) : (
        <>
          <div className="fg">
            <select aria-label="Rating" {...field('s')}>{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}</select>
            <textarea className="full" rows="3" placeholder="How did you like it?" aria-label="Review" maxLength="1000" {...field('t')} />
          </div>
          <button className="btn sm" style={{ marginTop: 10 }} disabled={busy} onClick={submit}>{busy ? 'Posting…' : 'Post review'}</button>
          <p className="meta" style={{ marginTop: 6 }}>You can review products you have ordered. Reviews show your first name.</p>
        </>
      )}
    </>
  )
}

/* five stars, filled up to the rating */
function Rating({ value }) {
  const n = Math.round(Number(value))
  return <span className="rt" role="img" aria-label={`${value} out of 5`}>{[0, 1, 2, 3, 4].map(i => <Icon key={i} name="star" size={17} fill={i < n ? 'currentColor' : 'none'} />)}</span>
}

function Details({ p }) {
  const navigate = useNavigate()
  const [picked, setVi] = useState(0)
  const vi = Math.min(picked, p.variants.length - 1) // the admin may remove a pack size while this is open
  const [qty, setQty] = useState(1)
  const [tab, setTab] = useState('d')
  const [shot, setShot] = useState(0) // 0 = front of the pack, 1 = the second photo
  const liked = useStored('wish', EMPTY_LIST).includes(p.id)
  useTitle(p.name)

  const v = p.variants[vi], stock = stockOf(p, vi), low = stock <= 10, q = Math.min(qty, Math.max(1, stock))
  const cat = category(p.cat)
  const save = v.mrp ? (v.mrp - v.p) * q : 0
  const second = p.img2 ? IMG(p.img2) : ''
  const related = [...PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id), ...PRODUCTS.filter(x => x.cat !== p.cat)].slice(0, 4)
  const buyNow = () => {
    if (cart.add(p.id, vi, q) || qtyInCart(p.id, vi)) navigate('/checkout')
  }

  return (
    <div className="wrap">
      <div className="crumb"><Link to="/">Home</Link> › <Link to={`/shop?c=${cat.slug}`}>{cat.name}</Link> › {p.name}</div>
      <div className="pd">
        <div className="gal-w">
          <div className="gal">
            {shot === 1 && second ? <img src={second} alt={`${p.name}, second photo`} /> : <ProductImage product={p} />}
            <span className="gal-ledge" aria-hidden="true" />
          </div>
          {second && (
            <div className="thumbs" role="group" aria-label="Product photos">
              <button type="button" className={shot === 0 ? 'on' : ''} aria-label="Show the front of the pack" aria-pressed={shot === 0} onClick={() => setShot(0)}><ProductImage product={p} /></button>
              <button type="button" className={shot === 1 ? 'on' : ''} aria-label="Show the second photo" aria-pressed={shot === 1} onClick={() => setShot(1)}><img src={second} alt="" /></button>
            </div>
          )}
        </div>
        <div className="pd-info">
          <Link className="pd-cat" to={`/shop?c=${cat.slug}`}>{cat.name}</Link>
          <h1>{p.name}</h1>
          <div className="pd-rate">{p.reviews ? <><Rating value={p.rating} /><span>{p.rating}</span><span className="meta">· {p.reviews} review{p.reviews > 1 ? 's' : ''}</span></> : <span className="meta">No reviews yet</span>}</div>
          <p className="pd-desc">{p.desc}</p>
          {p.tags.length > 0 && <div className="tags">{p.tags.map(t => <span key={t}>{t}</span>)}</div>}

          <div className="pd-buy">
            <div className="pd-price">
              <b className="bigprice">{inr(v.p * q)}</b>
              {v.mrp && <s>{inr(v.mrp * q)}</s>}
              {save > 0 && <em>Save {inr(save)}</em>}
              <small>Incl. GST</small>
            </div>
            <p className="pd-lab">{p.variants.length > 1 ? 'Choose weight' : 'Pack'}</p>
            <div className="opts">{p.variants.map((x, i) => <button key={x.w} className={i === vi ? 'on' : ''} aria-pressed={i === vi} onClick={() => { setVi(i); setQty(1) }}><span>{x.w}</span><small>{inr(x.p)}</small></button>)}</div>
            <p className={'pd-stock' + (stock <= 0 ? ' out' : low ? ' low' : '')}>{stock > 0 ? (low ? `Only ${stock} left` : 'In stock') : 'Out of stock'}</p>
            <div className="actions">
              <div className="qty">
                <button aria-label="Remove one" onClick={() => setQty(Math.max(1, q - 1))}>−</button>
                <span>{q}</span>
                <button aria-label="Add one" onClick={() => setQty(q + 1)} disabled={q >= stock}>+</button>
              </div>
              <button className="btn" disabled={stock <= 0} onClick={() => cart.add(p.id, vi, q)}>Add to cart</button>
              <button className="btn alt" disabled={stock <= 0} onClick={buyNow}>Buy now</button>
              <button type="button" className={'pd-heart' + (liked ? ' on' : '')} aria-pressed={liked} aria-label={liked ? 'Remove from wishlist' : 'Save to wishlist'} title={liked ? 'Saved in your wishlist' : 'Save to wishlist'} onClick={() => wish.toggle(p.id)}><Icon name="heart" size={22} /></button>
            </div>
          </div>

          <ul className="assure">
            <li><Icon name="wallet" size={20} /><span><b>Cash on delivery</b>Pay when your order arrives</span></li>
            <li><Icon name="jar" size={20} /><span><b>Replaced if damaged</b>If it arrives damaged, we replace it</span></li>
          </ul>
        </div>
      </div>
      <div className="buybar">
        <div><small>{v.w}{q > 1 && ` × ${q}`}</small><b>{inr(v.p * q)}</b></div>
        <button className="btn" disabled={stock <= 0} onClick={() => cart.add(p.id, vi, q)}>{stock <= 0 ? 'Out of stock' : 'Add to cart'}</button>
      </div>

      <div className="tabs" role="tablist">
        {[['d', 'Description'], ['i', 'Ingredients'], ['s', 'Shelf life'], ['r', `Reviews (${p.reviews})`]].map(([key, label]) => (
          <button key={key} role="tab" aria-selected={tab === key} className={tab === key ? 'on' : ''} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>
      <div className="panel" role="tabpanel">
        {tab === 'd' && <><p>{p.desc}</p><p style={{ marginTop: 8 }}>Storage: keep in a cool, dry place and close the pack tightly after use.</p></>}
        {tab === 'i' && <p>{p.ingredients}</p>}
        {tab === 's' && <p>Best before: <b>{p.shelf}</b> from the date of packing.</p>}
        {tab === 'r' && <Reviews productId={p.id} count={p.reviews} />}
      </div>

      <div className="sec-h" style={{ marginTop: 36 }}><div><span className="kicker">More from our kitchen</span><h2>You may also like</h2></div></div>
      <div className="grid" style={{ paddingBottom: 30 }}>{related.map(x => <ProductCard key={x.id} product={x} />)}</div>
    </div>
  )
}

export default function Product() {
  const { id } = useParams()
  const p = prod(id)
  if (!p) return <div className="wrap"><div className="empty" style={{ margin: '30px 0' }}><h3>This product is not available</h3><p>It may have sold out or been removed.</p><Link className="btn" style={{ marginTop: 14 }} to="/shop?c=all">See all products</Link></div></div>
  return <Details key={p.id} p={p} />
}
