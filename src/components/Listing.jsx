/* Product grid with filters, and sort (Shop and Search pages). */
import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from './ProductCard.jsx'
import Pagination from './Pagination.jsx'
import { stockOf } from '../lib/shop.js'

const PRICES = [
  ['u100', 'Under ₹100', n => n < 100],
  ['mid', '₹100 – ₹200', n => n >= 100 && n <= 200],
  ['o200', 'Above ₹200', n => n > 200],
]
const TAGS = ['Vegan', 'Millet', 'Protein', 'Non-veg masala']
const SORTS = {
  pl: (a, b) => a.variants[0].p - b.variants[0].p,
  ph: (a, b) => b.variants[0].p - a.variants[0].p,
  az: (a, b) => a.name.localeCompare(b.name),
  rt: (a, b) => b.rating - a.rating,
}
const PAGE_SIZE = 12
const toggle = (list, x) => list.includes(x) ? list.filter(y => y !== x) : [...list, x]

export default function Listing({ pool, defaultSortLabel }) {
  const [prices, setPrices] = useState([])
  const [tags, setTags] = useState([])
  const [inStock, setInStock] = useState(false)
  const [sort, setSort] = useState('')
  const [open, setOpen] = useState(false)
  const [params, setParams] = useSearchParams()
  const top = useRef(null)
  const active = prices.length + tags.length + (inStock ? 1 : 0)

  let items = pool.filter(p =>
    (!prices.length || PRICES.some(([id, , test]) => prices.includes(id) && test(p.variants[0].p))) &&
    (!tags.length || tags.some(t => p.tags.includes(t))) &&
    (!inStock || p.variants.some((_, i) => stockOf(p, i) > 0)))
  if (sort) items = [...items].sort(SORTS[sort]) // default keeps the given order (best match first)

  const pages = Math.max(1, Math.ceil(items.length / PAGE_SIZE))
  const page = Math.min(Math.max(parseInt(params.get('p'), 10) || 1, 1), pages)
  const from = (page - 1) * PAGE_SIZE
  const shown = items.slice(from, from + PAGE_SIZE)
  // the page number lives in the address (?p=2), so Back returns to the same page
  const setPage = n => {
    const next = new URLSearchParams(params)
    if (n > 1) next.set('p', n); else next.delete('p')
    setParams(next)
    if (top.current) window.scrollTo({ top: top.current.getBoundingClientRect().top + window.scrollY - 130, behavior: 'instant' })
  }
  // changing a filter or the sort starts again from page 1, without jumping the screen
  const restart = fn => (...a) => { fn(...a); if (params.has('p')) { const next = new URLSearchParams(params); next.delete('p'); setParams(next, { replace: true }) } }

  return (
    <div className="list-layout" ref={top}>
      <div className="toolbar">
        <b className="tb-count">{items.length ? <>Showing <em>{from + 1}–{from + shown.length}</em> of {items.length} product{items.length === 1 ? '' : 's'}</> : '0 products'}</b>
        <div className="tb-r">
          <button type="button" className="btn ghost filter-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? 'Hide filters' : active ? `Filters (${active})` : 'Filters'}
          </button>
          <select value={sort} onChange={restart(e => setSort(e.target.value))} aria-label="Sort">
            <option value="">Sort: {defaultSortLabel}</option>
            <option value="pl">Price: Low to high</option>
            <option value="ph">Price: High to low</option>
            <option value="az">Name: A to Z</option>
            <option value="rt">Top rated</option>
          </select>
        </div>
      </div>
      <aside className={'filters' + (open ? ' open' : '')}>
        <h4>Price</h4>
        {PRICES.map(([id, label]) => <label key={id}><input type="checkbox" checked={prices.includes(id)} onChange={restart(() => setPrices(toggle(prices, id)))} /> {label}</label>)}
        <h4>Diet / type</h4>
        {TAGS.map(t => <label key={t}><input type="checkbox" checked={tags.includes(t)} onChange={restart(() => setTags(toggle(tags, t)))} /> {t}</label>)}
        <h4>Availability</h4>
        <label><input type="checkbox" checked={inStock} onChange={restart(e => setInStock(e.target.checked))} /> In stock only</label>
        {active > 0 && <button type="button" className="lnk clear" onClick={restart(() => { setPrices([]); setTags([]); setInStock(false) })}>Clear all filters</button>}
      </aside>
      <div className="grid">
        {items.length ? shown.map(p => <ProductCard key={p.id} product={p} />) : (
          <div className="empty" style={{ gridColumn: '1/-1' }}><h3>No products found</h3><p>Try clearing a filter or searching for something else.</p></div>
        )}
      </div>
      <Pagination page={page} pages={pages} onPage={setPage} />
    </div>
  )
}
