import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import Icon from './Icon.jsx'
import MobileMenu from './MobileMenu.jsx'
import WhatsAppIcon from './WhatsAppIcon.jsx'
import ProductImage from './ProductImage.jsx'
import { CONTENT, LOGO } from '../data/catalog.js'
import { IMG } from '../lib/images.js'
import { inr, telHref } from '../lib/format.js'
import { useStored, EMPTY_LIST } from '../lib/store.js'
import { searchProducts } from '../lib/search.js'
import { cartLines, prod } from '../lib/shop.js'
import { toast } from '../lib/toast.js'

const NAV = [
  ['/', 'Home'], ['/shop?c=all', 'Shop all'], ['/offers', 'Offers & combos'], ['/orders', 'My orders'],
  ['/about#about', 'Our story'], ['/about#contact', 'Contact'], ['/about#faq', 'Help'],
]
/* the wide-screen bar keeps to the main pages: orders are under the account, help is in the footer */
const TOP = [['/', 'Home'], ['/shop?c=all', 'Shop'], ['/offers', 'Offers'], ['/about#about', 'Our story'], ['/about#contact', 'Contact']]

function SearchBox() {
  const [params] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const urlQuery = location.pathname === '/search' ? params.get('q') || '' : ''
  const [q, setQ] = useState(urlQuery)
  const [open, setOpen] = useState(false)
  useEffect(() => { setQ(urlQuery); setOpen(false) }, [urlQuery, location.pathname])

  const submit = () => {
    if (!q.trim()) return toast('Please type what you are looking for')
    setOpen(false)
    navigate('/search?q=' + encodeURIComponent(q.trim()))
  }
  const show = open && q.trim().length >= 2
  const result = show ? searchProducts(q) : null
  const list = result ? (result.main.length ? result.main : result.near).slice(0, 6) : []

  return (
    <div className="hsearch" role="search">
      <input type="search" autoComplete="off" enterKeyHint="search" aria-label="Search products" placeholder="Search products…"
        value={q} onChange={e => { setQ(e.target.value); setOpen(true) }} onBlur={() => setOpen(false)}
        onKeyDown={e => { if (e.key === 'Enter') submit(); if (e.key === 'Escape') setOpen(false) }} />
      <button type="button" onClick={submit} aria-label="Search"><Icon name="search" size={20} /><span>Search</span></button>
      {show && (
        /* preventDefault keeps focus in the input so a click is not lost to blur */
        <div className="sugg" onMouseDown={e => e.preventDefault()}>
          {!list.length && <p className="sg-h">No product names match. Press Search to look in ingredients too.</p>}
          {list.length > 0 && !result.main.length && <p className="sg-h">Did you mean…</p>}
          {list.map(p => (
            <Link key={p.id} to={`/product/${p.id}`} onClick={() => setOpen(false)}>
              <ProductImage product={p} /><span>{p.name}<small>{inr(p.variants[0].p)}</small></span>
            </Link>
          ))}
          <button type="button" className="sg-all" onClick={submit}>See all results for “{q.trim()}”</button>
        </div>
      )}
    </div>
  )
}

/* A short bump on the cart count, so it is clear that something was added. */
function useBump(value) {
  const ref = useRef(null)
  const previous = useRef(value)
  useEffect(() => {
    const grew = value > previous.current
    previous.current = value
    if (!grew || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    ref.current?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' })
  }, [value])
  return ref
}

/* Slimmer once the page has been scrolled. Two different limits, so it does not flicker at the edge. */
function useScrolled() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const check = () => setScrolled(was => scrollY > (was ? 10 : 60))
    check()
    addEventListener('scroll', check, { passive: true })
    return () => removeEventListener('scroll', check)
  }, [])
  return scrolled
}

/* The top links, with a green pill that slides to the one being pointed at and rests on the current page. */
function TopLinks({ isActive }) {
  const { pathname, hash } = useLocation()
  const [hover, setHover] = useState(null)
  const nav = useRef(null)
  const pill = useRef(null)
  const lit = hover ?? TOP.find(([to]) => isActive(to))?.[0]
  useEffect(() => setHover(null), [pathname, hash])
  useLayoutEffect(() => {
    const place = () => {
      const link = nav.current.querySelector('a.lit')
      const s = pill.current.style
      s.opacity = link ? 1 : 0
      if (!link) return
      s.width = link.offsetWidth + 'px'
      s.translate = link.offsetLeft + 'px'
    }
    place()
    // the links move when the window is resized or the web font arrives
    const watch = new ResizeObserver(place)
    nav.current.querySelectorAll('a').forEach(a => watch.observe(a))
    watch.observe(nav.current)
    return () => watch.disconnect()
  }, [lit])
  return (
    <nav className="navl" aria-label="Main" ref={nav} onMouseLeave={() => setHover(null)} onBlur={() => setHover(null)}>
      <i className="pill" ref={pill} aria-hidden="true" />
      {TOP.map(([to, label]) => (
        <Link key={to} to={to} className={to === lit ? 'lit' : ''} aria-current={isActive(to) ? 'page' : undefined}
          onMouseEnter={() => setHover(to)} onFocus={() => setHover(to)}>{label}</Link>
      ))}
    </nav>
  )
}

export default function Header() {
  const { pathname, hash } = useLocation()
  const user = useStored('user', null)
  // only what the cart and wishlist pages will show: a saved item the shop no longer sells is not counted
  useStored('cart', EMPTY_LIST)
  const count = cartLines().reduce((a, x) => a + x.q, 0)
  const wished = useStored('wish', EMPTY_LIST).filter(prod).length
  const { contact } = CONTENT
  const badge = useBump(count)
  const [menu, setMenu] = useState(false)
  const scrolled = useScrolled()
  const account = user ? '/profile' : '/login'
  const isActive = to => {
    const [path, anchor] = to.split('?')[0].split('#')
    return path === pathname && (!anchor || hash === '#' + anchor || (!hash && anchor === 'about'))
  }
  const tabs = [['/', 'Home', 'home'], ['/shop?c=all', 'Shop', 'basket'], ['/offers', 'Offers', 'tag'], ['/cart', 'Cart', 'bag'], [account, user ? 'Account' : 'Login', 'user']]

  return (
    <>
      <header className={'hdr float' + (scrolled ? ' small' : '')}>
        <div className="wrap hdr-in">
          <button type="button" className="burger" aria-label="Open menu" aria-expanded={menu} onClick={() => setMenu(true)}><Icon name="menu" /></button>
          <Link className="logo" to="/">
            <img src={IMG(LOGO)} alt="" />
            <span><b>Cook with Sangeetha</b><small>Homemade masalas · Bangalore</small></span>
          </Link>
          <TopLinks isActive={isActive} />
          <SearchBox />
          <div className="icons">
            <Link to={account} className="acct" aria-label={user ? 'My account' : 'Login'} title={user ? 'My account' : 'Login'}>
              {user?.name ? <i aria-hidden="true">{user.name.trim()[0].toUpperCase()}</i> : <Icon name="user" />}
              <span>{user ? 'Account' : 'Login'}</span>
            </Link>
            <Link to="/wishlist" aria-label={`Wishlist${wished ? `, ${wished} saved` : ''}`} title="Wishlist"><Icon name="heart" /><span>Saved</span><em>{wished || ''}</em></Link>
            <Link to="/cart" className="cart" aria-label={`Cart${count ? `, ${count} items` : ''}`} title="Cart"><Icon name="bag" /><span>Cart</span><em ref={badge}>{count || ''}</em></Link>
          </div>
        </div>
      </header>
      <MobileMenu open={menu} onClose={() => setMenu(false)} links={NAV} isActive={isActive} />
      <nav className="tabbar" aria-label="Quick links">
        {tabs.map(([to, label, icon]) => <Link key={label} to={to} className={to.split('?')[0] === pathname ? 'on' : ''}><Icon name={icon} />{label}{icon === 'bag' && count > 0 && <em>{count}</em>}</Link>)}
      </nav>
      {!['/checkout', '/payment'].includes(pathname) && <a className={'wa' + (['/shop', '/search', '/cart', '/profile'].includes(pathname) ? ' tuck' : '')} href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp" title="Chat with us on WhatsApp"><WhatsAppIcon size={34} /></a>}
    </>
  )
}
