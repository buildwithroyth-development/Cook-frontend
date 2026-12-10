import { useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import Combos from '../components/Combos.jsx'
import { CATS, PRODUCTS, DEF_CONTENT, TESTIMONIALS, LOGO } from '../data/catalog.js'
import { IMG } from '../lib/images.js'
import { telHref } from '../lib/format.js'
import useTitle from '../lib/useTitle.js'

const PHOTOS = [['grind', 'center 60%'], ['pour', 'center 30%'], ['spice', 'center']]
const photo = name => IMG(`local/${name}.jpg`)
const SLIDES = DEF_CONTENT.slides.filter(s => s.on)

const used = new Set()
const pick = list => list.filter(p => !used.has(p.id)).slice(0, 8).map(p => (used.add(p.id), p))
const discount = p => (p.variants[0].mrp - p.variants[0].p) / p.variants[0].mrp
const TABS = [
  ['best', 'Best sellers', pick([...PRODUCTS].sort((a, b) => b.reviews - a.reviews))],
  ['trend', 'New & trending', pick(PRODUCTS.filter(p => p.trending))],
  ['offer', 'Biggest savings', pick(PRODUCTS.filter(p => p.variants[0].mrp).sort((a, b) => discount(b) - discount(a)))],
].filter(t => t[2].length)

const highlight = text => text.split('*').map((part, i) => i % 2 ? <em key={i}>{part}</em> : part)

const Orn = ({ left }) => <div className="orn" aria-hidden="true" style={left ? { justifyContent: 'flex-start' } : undefined}>✦</div>

function Hero() {
  const [at, setAt] = useState(0)
  const { contact } = DEF_CONTENT
  const go = n => setAt((n + SLIDES.length) % SLIDES.length)
  return (
    <section className="hero" aria-label="Featured">
      {SLIDES.map((s, k) => {
        const [name, pos] = PHOTOS[k % 3], Heading = k ? 'h2' : 'h1'
        return (
          <div key={s.h} className={`sl${k === at ? ' on' : ''}${k % 3 ? ' tall' : ''}`}>
            <div className="ph"><img src={photo(name)} alt="" style={{ objectPosition: pos }} /></div>
            <div className="tx"><div>
              <span className="eb">{s.eyebrow}</span>
              <Heading>{highlight(s.h)}</Heading>
              <p>{s.p}</p>
              <div className="cta">
                <Link className="btn" to={s.link}>{s.btn}</Link>
                <a className="btn ghost" href={telHref(contact.phone)}>📞 Call {contact.phone}</a>
              </div>
            </div></div>
          </div>
        )
      })}
      {SLIDES.length > 1 && (
        <div className="bnav">
          <button className="ar" type="button" aria-label="Previous banner" onClick={() => go(at - 1)}>‹</button>
          {SLIDES.map((s, k) => <button key={s.h} type="button" className={'dt' + (k === at ? ' on' : '')} aria-label={`Banner ${k + 1}`} aria-current={k === at} onClick={() => go(k)} />)}
          <button className="ar" type="button" aria-label="Next banner" onClick={() => go(at + 1)}>›</button>
        </div>
      )}
    </section>
  )
}

function Seal({ color, title, text, children }) {
  return (
    <div>
      <svg viewBox="0 0 96 96" style={{ color }} aria-hidden="true">
        <path d="M48 3l9 7 11-3 5 10 11 3-1 11 8 8-6 10 3 11-10 5-3 11-11-1-8 8-10-6-11 3-5-10-11-3 1-11-8-8 6-10-3-11 10-5 3-11 11 1z" fill="currentColor" />
        <circle cx="48" cy="48" r="31" fill="#fff" stroke="#D99A2B" strokeWidth="4" />
        {children}
      </svg>
      <h3>{title}</h3><p>{text}</p>
    </div>
  )
}

export default function Home() {
  useTitle('')
  const [tab, setTab] = useState(TABS[0][0])
  const { contact, about, faq } = DEF_CONTENT
  const shelf = TABS.find(t => t[0] === tab)[2]
  const sample = PRODUCTS.find(p => p.name === 'Sambar Powder')
  const circles = [{ slug: 'all', name: 'All products', img: sample?.img, icon: '🛒' }, ...CATS]

  return (
    <>
      <Hero />
      <div className="strip"><ul><li>Cash on delivery</li><li>Free delivery above ₹499</li><li>No added colour</li><li>No preservatives</li></ul></div>

      <section className="circlesw" aria-labelledby="cH"><div className="wrap">
        <div className="ttl"><Orn /><h2 id="cH">Shop by category</h2><p>Tap a picture to see everything on that shelf.</p></div>
        <nav className="circles" aria-label="Product categories" style={{ padding: 0 }}>
          {circles.map(c => {
            const img = c.img || PRODUCTS.find(p => p.cat === c.slug && p.img)?.img
            return <Link key={c.slug} to={`/shop?c=${c.slug}`}><i>{img ? <img src={IMG(img)} alt="" loading="lazy" /> : c.icon}</i>{c.name}</Link>
          })}
        </nav>
      </div></section>

      <section className="wrap badges" aria-label="Why choose us">
        <Seal color="#5E7A3A" title="Natural ingredients" text="No colour, no preservatives"><path d="M36 58c0-14 10-24 26-24-1 16-10 25-24 25m-2 6c4-8 10-14 18-18" fill="none" stroke="#5E7A3A" strokeWidth="3.5" strokeLinecap="round" /></Seal>
        <Seal color="#A8231A" title="Home recipes" text="Made in small batches"><path d="M34 52h28v12H34zM36 52c-6-2-6-12 2-12 0-8 12-10 14-3 6-4 14 2 10 9 4 2 2 6-2 6" fill="none" stroke="#A8231A" strokeWidth="3.5" strokeLinejoin="round" /></Seal>
        <Seal color="#2F5F8A" title="FSSAI licensed" text="Licence 11226333000163"><path d="M36 49l8 8 16-17" fill="none" stroke="#2F5F8A" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" /></Seal>
        <Seal color="#8A5A2B" title="Cash on delivery" text="Or pay by UPI / card"><text x="48" y="60" textAnchor="middle" fontSize="30" fontWeight="700" fill="#8A5A2B" fontFamily="Manrope,Arial">₹</text></Seal>
      </section>

      <section className="blk tint shop" aria-labelledby="pH"><div className="wrap">
        <div className="head"><Orn /><h2 id="pH">Stock your everyday kitchen.</h2><p>Our favourites, picked for you. Press <b>Add to cart</b>, then use <b>−</b> and <b>+</b> to change how many.</p></div>
        <div className="ptabs" role="group" aria-label="Choose products to show">
          {TABS.map(([key, label]) => <button type="button" key={key} className={key === tab ? 'on' : ''} aria-pressed={key === tab} onClick={() => setTab(key)}>{label}</button>)}
        </div>
        <div className="grid">{shelf.map(p => <ProductCard key={p.id} product={p} />)}</div>
        <div className="allbtn">
          <Link className="btn ghost" to={tab === 'offer' ? '/offers' : '/shop?c=all'}>{tab === 'offer' ? 'See all offers' : `See all ${PRODUCTS.length} products`}</Link>
        </div>
      </div></section>

      <section className="craft" aria-labelledby="crH"><div className="wrap">
        <div className="ttl"><Orn /><h2 id="crH">From our stone mortar to your kitchen</h2><p>The slow, traditional way, so every pack tastes like home.</p></div>
        <div className="cards">
          {[
            ['spice', 'Whole cinnamon, cardamom and star anise in a stone mortar', '01', 'Hand-picked spices', 'We choose whole spices, dals and millets with care. Nothing artificial goes in.'],
            ['grind', 'Spices being ground by hand in a traditional stone mortar', '02', 'Roasted & stone ground', 'Roasted slowly and ground in small batches, the way it is done at home.'],
            ['pour', 'Fresh masala powder pouring from a bowl', '03', 'Fresh to your door', 'Packed fresh and sent to you, with cash on delivery anywhere in India.'],
          ].map(([img, alt, no, title, text]) => (
            <figure key={no}><div className="im"><img src={photo(img)} alt={alt} loading="lazy" /></div><figcaption><span className="no">{no}</span><h3>{title}</h3><p>{text}</p></figcaption></figure>
          ))}
        </div>
      </div></section>

      <section className="blk" id="combos"><div className="wrap">
        <div className="sec-h"><div><h2>Combo packs</h2><p>Bundle your favourites and save more</p></div><Link className="more" to="/offers">All offers &amp; coupons</Link></div>
        <Combos pictures />
      </div></section>

      <section className="promise" aria-label="Our freshness promise">
        <div className="tx">
          <Orn left />
          <blockquote>“Every spoon is <em>roasted, ground and packed</em> in small batches — never sitting in a warehouse.”</blockquote>
          <ul><li>No added colour and no preservatives</li><li>Made in a home kitchen in Bangalore</li><li>FSSAI licensed, packed hygienically</li><li>Easy replacement if anything arrives damaged</li></ul>
          <Link className="btn" to="/shop?c=all">Shop fresh masalas</Link>
        </div>
        <div className="im"><img src={photo('pour')} alt="Freshly ground masala powder falling into a heap" loading="lazy" /></div>
      </section>

      <section className="blk tint story" aria-labelledby="sH"><div className="wrap in">
        <div>
          <Orn left /><span className="eyebrow">Meet Sangeetha</span>
          <h2 id="sH">A home kitchen.<br />A world of flavour.</h2>
          <p>{about.p1}</p><p>{about.p2}</p>
          <ul><li>Small-batch, freshly ground spices</li><li>Millet-rich instant mixes and health mixes</li><li>FSSAI licensed and GST registered</li></ul>
          <Link className="btn" to="/about#about">Read our story</Link>
        </div>
        <div className="frame">
          <img className="lg" src={IMG(LOGO)} alt="Cook with Sangeetha logo" />
          {TESTIMONIALS.map(([name, text]) => <blockquote key={text}>“{text}”<cite>{name}, feedback on cookwithsangeetha.com</cite></blockquote>)}
        </div>
      </div></section>

      <section className="blk" aria-labelledby="hH"><div className="wrap">
        <div className="ttl"><Orn /><h2 id="hH">How to order</h2></div>
        <ol className="steps">
          <li><h3>Choose items</h3><p>Tap a round picture or a shelf, then press <b>Add to cart</b>.</p></li>
          <li><h3>Open your cart</h3><p>Press <b>Cart</b> at the top. Add a coupon code if you have one.</p></li>
          <li><h3>Your details</h3><p>Verify your mobile number and type your address.</p></li>
          <li><h3>Pay your way</h3><p>Cash on delivery, UPI or card. Track it in <b>My orders</b>.</p></li>
        </ol>
        <p style={{ textAlign: 'center', margin: '20px auto 0' }}>Prefer to talk? Call <a href={telHref(contact.phone)} style={{ color: 'var(--green)', fontWeight: 700, textDecoration: 'underline' }}>{contact.phone}</a> and we will take your order on the phone.</p>
      </div></section>

      <section className="blk tint faq" aria-labelledby="fH"><div className="wrap faqw">
        <div className="ttl"><Orn /><h2 id="fH">Common questions</h2></div>
        {faq.map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        <p style={{ textAlign: 'center', margin: '20px auto 0' }}><Link className="btn ghost" to="/about#contact">Still need help? Contact us</Link></p>
      </div></section>
    </>
  )
}
