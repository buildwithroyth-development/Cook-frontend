import { useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import Icon from '../components/Icon.jsx'
import WhatsAppIcon from '../components/WhatsAppIcon.jsx'
import Combos from '../components/Combos.jsx'
import Deco from '../components/Deco.jsx'
import HeroCarousel from '../components/HeroCarousel.jsx'
import { PRODUCTS, COMBOS, CONTENT, SHOP, TESTIMONIALS } from '../data/catalog.js'
import { IMG } from '../lib/images.js'
import { categories } from '../lib/categories.js'
import { telHref } from '../lib/format.js'
import useTitle from '../lib/useTitle.js'

const photo = name => IMG(`local/${name}.jpg`)
const discount = p => (p.variants[0].mrp - p.variants[0].p) / p.variants[0].mrp
/* the three product tabs; a product shows in one of them only */
function shelves() {
  const used = new Set()
  const pick = list => list.filter(p => !used.has(p.id)).slice(0, 8).map(p => (used.add(p.id), p))
  return [
    ['best', 'Best sellers', pick([...PRODUCTS].filter(p => p.sold > 0).sort((a, b) => b.sold - a.sold))],
    ['trend', 'New & trending', pick([...PRODUCTS].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))],
    ['offer', 'Biggest savings', pick(PRODUCTS.filter(p => p.variants[0].mrp).sort((a, b) => discount(b) - discount(a)))],
  ].filter(t => t[2].length)
}

/* drawn pan for categories that have no photo yet (Kitchenware) */
const Pan = () => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <ellipse cx="20" cy="26" rx="15" ry="6" /><path d="M5 26v3c0 3.3 6.7 6 15 6s15-2.7 15-6v-3" /><path d="M34.5 24.5L45 20" /><path d="M15 15c0-2 2-2 2-4M21 15c0-2 2-2 2-4M27 15c0-2 2-2 2-4" />
  </svg>
)

function Categories() {
  const stocked = categories().filter(c => c.count) // an empty shelf is not shown
  if (!stocked.length) return null
  return (
    <section className="cats has-dc" aria-labelledby="cH">
      <Deco set="shelves" />
      <div className="wrap">
        <div className="sec-h">
          <div><span className="kicker">Our shelves</span><h2 id="cH">What would you like to cook?</h2><p>Pick a shelf to see everything on it.</p></div>
          <Link className="more" to="/shop?c=all">See all {PRODUCTS.length} products</Link>
        </div>
        <ul className="shelves">
          {stocked.map(c => (
            <li key={c.slug}>
              <Link className="bay" to={`/shop?c=${c.slug}`}>
                {/* one of the category's own packs */}
                <span className="packs" aria-hidden="true">
                  {c.pack ? <img src={IMG(c.pack)} alt="" loading="lazy" /> : <span className="pan"><Pan /></span>}
                </span>
                <span className="plank" aria-hidden="true" />
                <span className="ticket"><b>{c.name}</b><small>{c.count} product{c.count === 1 ? '' : 's'}</small></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* how a pack is made: picture, what it shows, step, one line */
const OLD_WAY = [
  ['pick', 'Hands sorting chillies, coriander and cinnamon on a brass plate', 'Hand-picked spices', 'Whole spices, dals and millets. Nothing artificial.'],
  ['grind', 'Hands grinding masala on a stone', 'Roasted & stone ground', 'Slow roasted, ground in small batches.'],
  ['pack', 'Spooning masala powder into a paper pouch', 'Packed fresh', 'Packed in small batches, sent to your door.'],
]

const ORDER_STEPS = [
  { icon: 'jar', title: 'Choose your items', text: <>Pick a category, then press <b>Add to cart</b>.</>, to: '/shop?c=all', go: 'Browse products' },
  { icon: 'bag', title: 'Check your cart', text: 'Change quantities and add a coupon code if you have one.', to: '/cart', go: 'Open cart' },
  { icon: 'pin', title: 'Give your address', text: 'Sign in with your email and type where to deliver.', to: '/login', go: 'Log in' },
  { icon: 'wallet', title: 'Pay your way', to: '/orders', go: 'View my orders' },
]

export default function Home() {
  useTitle('')
  const [chosen, setTab] = useState('best')
  const TABS = shelves()
  const [tab, , shelf = []] = TABS.find(t => t[0] === chosen) || TABS[0] || []
  const { contact, about, faq } = CONTENT
  // says only what the checkout really offers today
  const payText = SHOP.payment === 'off' ? 'Pay cash when your order arrives.'
    : SHOP.cod ? 'Cash on delivery, UPI or card, whichever suits you.' : 'UPI or card, whichever suits you.'

  return (
    <>
      <HeroCarousel />
      <ul className="promises">
        {[SHOP.cod && ['wallet', 'Cash on delivery', 'Pay when your order arrives'],
          ['leaf', 'Nothing artificial', 'No added colour or preservatives'],
          SHOP.fssai && ['shield', 'FSSAI licensed', `Licence ${SHOP.fssai}`]].filter(Boolean).map(([icon, title, line]) => (
          <li key={title}><i><Icon name={icon} size={28} /></i><div><b>{title}</b><span>{line}</span></div></li>
        ))}
      </ul>

      <Categories />

      <section className="blk tint shop has-dc" aria-labelledby="pH"><Deco set="favourites" /><div className="wrap">
        <div className="head"><span className="kicker">Loved at home</span><h2 id="pH">Our kitchen favourites</h2><p>Press <b>Add to cart</b>, then use <b>−</b> and <b>+</b> to change how many.</p></div>
        <div className="ptabs" role="group" aria-label="Choose products to show">
          {TABS.map(([key, label]) => <button type="button" key={key} className={key === tab ? 'on' : ''} aria-pressed={key === tab} onClick={() => setTab(key)}>{label}</button>)}
        </div>
        <div className="grid">{shelf.map(p => <ProductCard key={p.id} product={p} />)}</div>
        <div className="allbtn">
          <Link className="btn ghost" to={tab === 'offer' ? '/offers' : '/shop?c=all'}>{tab === 'offer' ? 'See all offers' : `See all ${PRODUCTS.length} products`}</Link>
        </div>
      </div></section>

      <section className="craft" aria-labelledby="crH"><div className="wrap">
        <div className="ttl"><span className="kicker">The old way</span><h2 id="crH">From our stone mortar to your kitchen</h2></div>
        <ol className="plates">
          {OLD_WAY.map(([img, alt, title, text], i) => (
            <li key={title}>
              <div className="rim"><img src={photo(img)} alt={alt} width="264" height="264" loading="lazy" /></div>
              <span className="num" aria-hidden="true">{i + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div></section>

      {COMBOS.length > 0 && <section className="blk" id="combos"><div className="wrap">
        <div className="sec-h"><div><h2>Combo packs</h2><p>Bundle your favourites and save more</p></div><Link className="more" to="/offers">All offers &amp; coupons</Link></div>
        <Combos />
      </div></section>}

      <section className="blk tint story" aria-labelledby="sH"><div className="wrap in">
        <div>
          <span className="kicker">Manakka manakka</span>
          <h2 id="sH">Meet Sangeetha</h2>
          <p>{about.p1}</p><p>{about.p2}</p>
          <ul><li>Small-batch, freshly ground spices</li><li>Millet-rich instant mixes and health mixes</li><li>FSSAI licensed and GST registered</li></ul>
          <Link className="btn" to="/about#about">Read our story</Link>
        </div>
        <div className="frame">
          <img className="cook" src={photo('sangeetha')} alt="Sangeetha, in a yellow kurta and black chef's cap" width="410" height="560" loading="lazy" />
          {TESTIMONIALS.map(([name, text]) => <blockquote key={text}>“{text}”<cite>{name}, feedback on cookwithsangeetha.com</cite></blockquote>)}
        </div>
      </div></section>

      <section className="blk has-dc" aria-labelledby="hH"><Deco set="order" /><div className="wrap">
        <div className="ttl"><span className="kicker">Four easy steps</span><h2 id="hH">How to order</h2></div>
        <ol className="steps">
          {ORDER_STEPS.map((step, i) => (
            <li key={step.title}>
              <Link to={step.to}>
                <span className="dot"><Icon name={step.icon} size={30} /><i aria-hidden="true">{i + 1}</i></span>
                <span className="what">
                  <h3>{step.title}</h3>
                  <p>{step.text || payText}</p>
                  <span className="go">{step.go} <Icon name="arrow" size={16} /></span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <div className="byphone">
          <p><b>Rather talk to us?</b> We will take your order on the phone.</p>
          <a className="btn" href={telHref(contact.phone)}><Icon name="phone" size={18} /> Call {contact.phone}</a>
          <a className="btn ghost" href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={20} /> WhatsApp</a>
        </div>
      </div></section>

      <section className="blk tint faq has-dc" aria-labelledby="fH"><Deco set="faq" /><div className="wrap faqw">
        <div className="ttl"><h2 id="fH">Common questions</h2></div>
        {faq.map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        <p style={{ textAlign: 'center', margin: '20px auto 0' }}><Link className="btn ghost" to="/about#contact">Still need help? Contact us</Link></p>
      </div></section>
    </>
  )
}
