import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'
import Deco from './Deco.jsx'
import ProductImage from './ProductImage.jsx'
import { PRODUCTS, COMBOS, CONTENT } from '../data/catalog.js'
import { IMG } from '../lib/images.js'
import { prod } from '../lib/shop.js'
import { telHref } from '../lib/format.js'

const WAIT = 7000 // long enough to read a slide without hurrying
/* Three banners: Sangeetha's photo, then the first (spoons) and third (combos) from the admin panel.
   The second admin banner is left out so that only one shows packs. */
const PHOTO = {
  photo: 'local/kitchen.jpg', eyebrow: 'Homemade in Bangalore', h: 'Crafted with love, *straight from our kitchen* to yours',
  p: 'Masalas, mixes and podis made in small batches by Sangeetha.', btn: 'Shop all products', link: '/shop?c=all',
}

const shelfOf = link => /[?&]c=([\w-]+)/.exec(link)?.[1]

/* A button set to a shelf the shop does not have would open an empty page, so it opens the mixes. */
function linkFor(link) {
  const shelf = shelfOf(link)
  const missing = shelf && shelf !== 'all' && !PRODUCTS.some(p => p.cat === shelf)
  return missing ? '/shop?c=instant-mix' : link
}

/* The packs that go with a slide, chosen by where its button leads. None means the spoons. */
function packsFor(link) {
  const list = link === '#combos' || link === '/offers'
    ? (COMBOS[0]?.items || []).map(prod)
    : PRODUCTS.filter(p => p.cat === shelfOf(link))
  return list.filter(p => p?.img).slice(0, 3)
}

function Art({ first, link, photo }) {
  if (photo) return <img className="bn-photo" src={IMG(photo)} alt="Sangeetha in her kitchen, holding a pack of her masala" width="447" height="354" />
  const packs = first ? [] : packsFor(link)
  if (!packs.length) return <img className="bn-spoons" src={IMG('local/spoons.webp')} alt="Wooden spoons heaped with chilli powder, turmeric and garam masala" width="1374" height="1145" />
  return <div className={'bn-packs n' + packs.length}>{packs.map(p => <ProductImage key={p.id} product={p} />)}</div>
}

/* The banners switched on in the content settings, laid over one another and fading
   from one to the next. They keep changing by themselves and wait while someone is moving through them with the keyboard. */
export default function HeroCarousel() {
  const slides = [PHOTO, ...CONTENT.slides.filter((x, i) => x.on && i !== 1)]
  const from = useRef(null) // where a swipe began
  const [at, setAt] = useState(0)
  const [held, setHeld] = useState(false)
  const many = slides.length > 1

  const go = i => setAt((i + slides.length) % slides.length)
  const swiped = e => {
    const moved = from.current === null ? 0 : e.clientX - from.current
    from.current = null
    if (Math.abs(moved) > 50) go(at + (moved < 0 ? 1 : -1))
  }

  useEffect(() => {
    if (!many || held) return
    const timer = setTimeout(() => go(at + 1), WAIT)
    return () => clearTimeout(timer)
  })

  const { contact } = CONTENT
  return (
    <section className="hero banner has-dc" aria-roledescription="carousel" aria-label="Featured"
      onFocus={e => setHeld(e.target.matches(':focus-visible'))} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false) }}>
      <Deco set="hero" />
      <div className="bn-stage" aria-live={held ? 'polite' : 'off'}
        onPointerDown={e => { from.current = e.clientX }} onPointerUp={swiped} onPointerCancel={() => { from.current = null }}>
        {slides.map((s, i) => {
          const H = i ? 'h2' : 'h1'
          return (
            <div className={'bn-slide' + (i === at ? ' on' : '')} key={i} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`} inert={i !== at}>
              <div className="wrap">
                <div className="bn-text">
                  {s.eyebrow && <p className="bn-eye">{s.eyebrow}</p>}
                  <H>{s.h.split('*').map((part, n) => (n % 2 ? <em key={n}>{part}</em> : part))}</H>
                  <p>{s.p.replace(/<\/?b>/g, '')}</p>
                  <div className="cta">
                    <Link className="btn" to={linkFor(s.link)}>{s.btn}</Link>
                    <a className="btn ghost bn-call" href={telHref(contact.phone)}><Icon name="phone" size={18} /> Call {contact.phone}</a>
                  </div>
                </div>
                <Art first={s === CONTENT.slides[0]} link={linkFor(s.link)} photo={s.photo} />
              </div>
            </div>
          )
        })}
      </div>
      {many && (
        <div className={'bn-ctl' + (held ? '' : ' auto')} style={{ '--wait': WAIT + 'ms' }}>
          <button type="button" className="bn-arrow prev" aria-label="Previous banner" onClick={() => go(at - 1)}><Icon name="chevron" size={22} /></button>
          <div className="bn-dots">
            {slides.map((s, i) => <button type="button" key={i} className={i === at ? 'on' : ''} aria-label={`Banner ${i + 1}`} aria-current={i === at} onClick={() => go(i)} />)}
          </div>
          <button type="button" className="bn-arrow next" aria-label="Next banner" onClick={() => go(at + 1)}><Icon name="chevron" size={22} /></button>
        </div>
      )}
    </section>
  )
}
