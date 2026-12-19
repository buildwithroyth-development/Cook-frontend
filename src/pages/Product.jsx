import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import ProductImage from '../components/ProductImage.jsx'
import { PRODUCTS, SAMPLE_REVIEWS } from '../data/catalog.js'
import { cart, wish, prod, category, stockOf, qtyInCart } from '../lib/shop.js'
import { useStored, set, EMPTY_LIST, EMPTY_OBJ } from '../lib/store.js'
import { inr, stars } from '../lib/format.js'
import { toast } from '../lib/toast.js'
import useTitle from '../lib/useTitle.js'

function Reviews({ productId, own }) {
  const [form, setForm] = useState({ n: '', s: '5', t: '' })
  const field = key => ({ value: form[key], onChange: e => setForm({ ...form, [key]: e.target.value }) })
  const all = [...own, ...SAMPLE_REVIEWS.map(([n, s, t]) => ({ n, s, t }))]
  const submit = () => {
    if (!form.n.trim() || !form.t.trim()) return toast('Please add your name and review')
    set('reviews_' + productId, [{ n: form.n.trim(), s: Number(form.s), t: form.t.trim() }, ...own])
    setForm({ n: '', s: '5', t: '' })
    toast('Thanks for your review!')
  }
  return (
    <>
      {all.map((r, i) => <div className="rev" key={i}><b>{r.n}</b> <span className="stars">{stars(r.s)}</span><p>{r.t}</p></div>)}
      <h4 style={{ margin: '18px 0 8px', color: 'var(--maroon)' }}>Write a review</h4>
      <div className="fg">
        <input placeholder="Your name" aria-label="Your name" {...field('n')} />
        <select aria-label="Rating" {...field('s')}>{[5, 4, 3, 2, 1].map(n => <option key={n}>{n}</option>)}</select>
        <textarea className="full" rows="3" placeholder="Share your experience" aria-label="Review" {...field('t')} />
      </div>
      <button className="btn sm" style={{ marginTop: 10 }} onClick={submit}>Submit review</button>
      <p className="demo">Demo: new reviews appear immediately here; in the real site they wait for approval.</p>
    </>
  )
}

function Details({ p }) {
  const navigate = useNavigate()
  const [vi, setVi] = useState(0)
  const [qty, setQty] = useState(1)
  const [tab, setTab] = useState('d')
  const liked = useStored('wish', EMPTY_LIST).includes(p.id)
  const own = useStored('reviews_' + p.id, EMPTY_LIST)
  useStored('sold', EMPTY_OBJ)
  useTitle(p.name)

  const v = p.variants[vi], stock = stockOf(p, vi), low = stock <= 25, q = Math.min(qty, Math.max(1, stock))
  const cat = category(p.cat)
  const related = [...PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id), ...PRODUCTS.filter(x => x.cat !== p.cat)].slice(0, 4)
  const buyNow = () => {
    if (cart.add(p.id, vi, q) || qtyInCart(p.id, vi)) navigate('/checkout')
  }

  return (
    <div className="wrap">
      <div className="crumb"><Link to="/">Home</Link> › <Link to={`/shop?c=${cat.slug}`}>{cat.name}</Link> › {p.name}</div>
      <div className="pd">
        <div className="gal-w"><div className="gal"><ProductImage product={p} /></div></div>
        <div>
          <h1>{p.name}</h1>
          <div className="stars">{stars(p.rating)} <span className="meta">{p.rating} · {p.reviews} reviews</span></div>
          <div className="tags">{p.tags.map(t => <span key={t}>{t}</span>)}</div>
          <p>{p.desc}</p>
          <div className="bigprice">{inr(v.p * q)}{v.mrp && <s>{inr(v.mrp * q)}</s>} <small style={{ fontSize: '.8rem', color: 'var(--mute)', fontWeight: 400 }}>(incl. GST)</small></div>
          <b>{p.variants.length > 1 ? 'Choose weight' : 'Pack'}</b>
          <div className="opts">{p.variants.map((x, i) => <button key={x.w} className={i === vi ? 'on' : ''} onClick={() => { setVi(i); setQty(1) }}>{x.w} · {inr(x.p)}</button>)}</div>
          <p style={{ marginBottom: 6, color: low ? '#b32020' : 'var(--green)' }}>{stock > 0 ? (low ? 'Only a few left' : 'In stock') : 'Out of stock'}</p>
          <div className="actions">
            <div className="qty">
              <button aria-label="Remove one" onClick={() => setQty(Math.max(1, q - 1))}>−</button>
              <span>{q}</span>
              <button aria-label="Add one" onClick={() => setQty(q + 1)} disabled={q >= stock}>+</button>
            </div>
            <button className="btn" disabled={stock <= 0} onClick={() => cart.add(p.id, vi, q)}>Add to cart</button>
            <button className="btn alt" disabled={stock <= 0} onClick={buyNow}>Buy now</button>
          </div>
          <button className="lnk save" aria-pressed={liked} onClick={() => wish.toggle(p.id)}>{liked ? '♥ Saved in your wishlist' : '♡ Save to wishlist'}</button>
          <ul className="assure">
            <li>Delivered in 3–5 working days</li>
            <li>Cash on delivery available</li>
            <li>Replaced if it arrives damaged</li>
          </ul>
        </div>
      </div>
      <div className="buybar">
        <div><small>{v.w}{q > 1 && ` × ${q}`}</small><b>{inr(v.p * q)}</b></div>
        <button className="btn" disabled={stock <= 0} onClick={() => cart.add(p.id, vi, q)}>{stock <= 0 ? 'Out of stock' : 'Add to cart'}</button>
      </div>

      <div className="tabs">
        {[['d', 'Description'], ['i', 'Ingredients'], ['s', 'Shelf life'], ['r', `Reviews (${own.length + SAMPLE_REVIEWS.length})`]].map(([key, label]) => (
          <button key={key} className={tab === key ? 'on' : ''} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>
      <div className="panel">
        {tab === 'd' && <><p>{p.desc}</p><p style={{ marginTop: 8 }}>Storage: keep in a cool, dry place and close the pack tightly after use.</p></>}
        {tab === 'i' && <p>{p.ingredients}</p>}
        {tab === 's' && <p>Best before: <b>{p.shelf}</b> from the date of packing.</p>}
        {tab === 'r' && <Reviews productId={p.id} own={own} />}
      </div>

      <div className="sec-h" style={{ marginTop: 36 }}><h2>You may also like</h2></div>
      <div className="grid" style={{ paddingBottom: 30 }}>{related.map(x => <ProductCard key={x.id} product={x} />)}</div>
    </div>
  )
}

export default function Product() {
  const { id } = useParams()
  const p = prod(id) || PRODUCTS[0]
  return <Details key={p.id} p={p} />
}
