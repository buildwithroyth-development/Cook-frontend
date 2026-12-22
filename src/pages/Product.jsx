import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import ProductImage from '../components/ProductImage.jsx'
import Icon from '../components/Icon.jsx'
import { IMG } from '../lib/images.js'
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
      <h4 style={{ margin: '18px 0 8px', color: 'var(--green2)' }}>Write a review</h4>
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

/* five stars, filled up to the rating */
function Rating({ value }) {
  const n = Math.round(Number(value))
  return <span className="rt" role="img" aria-label={`${value} out of 5`}>{[0, 1, 2, 3, 4].map(i => <Icon key={i} name="star" size={17} fill={i < n ? 'currentColor' : 'none'} />)}</span>
}

function Details({ p }) {
  const navigate = useNavigate()
  const [vi, setVi] = useState(0)
  const [qty, setQty] = useState(1)
  const [tab, setTab] = useState('d')
  const [shot, setShot] = useState(0) // 0 = front of the pack, 1 = the second photo
  const liked = useStored('wish', EMPTY_LIST).includes(p.id)
  const own = useStored('reviews_' + p.id, EMPTY_LIST)
  useStored('sold', EMPTY_OBJ)
  useTitle(p.name)

  const v = p.variants[vi], stock = stockOf(p, vi), low = stock <= 25, q = Math.min(qty, Math.max(1, stock))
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
          <div className="pd-rate"><Rating value={p.rating} /><span>{p.rating}</span><span className="meta">· {p.reviews} reviews</span></div>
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
            <p className={'pd-stock' + (stock <= 0 ? ' out' : low ? ' low' : '')}>{stock > 0 ? (low ? 'Only a few left' : 'In stock') : 'Out of stock'}</p>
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
        {[['d', 'Description'], ['i', 'Ingredients'], ['s', 'Shelf life'], ['r', `Reviews (${own.length + SAMPLE_REVIEWS.length})`]].map(([key, label]) => (
          <button key={key} role="tab" aria-selected={tab === key} className={tab === key ? 'on' : ''} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>
      <div className="panel" role="tabpanel">
        {tab === 'd' && <><p>{p.desc}</p><p style={{ marginTop: 8 }}>Storage: keep in a cool, dry place and close the pack tightly after use.</p></>}
        {tab === 'i' && <p>{p.ingredients}</p>}
        {tab === 's' && <p>Best before: <b>{p.shelf}</b> from the date of packing.</p>}
        {tab === 'r' && <Reviews productId={p.id} own={own} />}
      </div>

      <div className="sec-h" style={{ marginTop: 36 }}><div><span className="kicker">More from our kitchen</span><h2>You may also like</h2></div></div>
      <div className="grid" style={{ paddingBottom: 30 }}>{related.map(x => <ProductCard key={x.id} product={x} />)}</div>
    </div>
  )
}

export default function Product() {
  const { id } = useParams()
  const p = prod(id) || PRODUCTS[0]
  return <Details key={p.id} p={p} />
}
