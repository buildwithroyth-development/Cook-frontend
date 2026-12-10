/* Product grid with filters, sort and layout switcher (Shop and Search pages). */
import { useState } from 'react'
import ProductCard from './ProductCard.jsx'
import { useStored, set } from '../lib/store.js'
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
const VIEWS = {
  grid: ['Grid view', <><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></>],
  big: ['Large view', <><rect x="3" y="3" width="8" height="18" rx="2" /><rect x="13" y="3" width="8" height="18" rx="2" /></>],
  list: ['List view', <><rect x="3" y="4" width="6" height="6" rx="1.5" /><rect x="11" y="5" width="10" height="2" rx="1" /><rect x="3" y="14" width="6" height="6" rx="1.5" /><rect x="11" y="15" width="10" height="2" rx="1" /></>],
}
const toggle = (list, x) => list.includes(x) ? list.filter(y => y !== x) : [...list, x]

export default function Listing({ pool, defaultSortLabel }) {
  const [prices, setPrices] = useState([])
  const [tags, setTags] = useState([])
  const [inStock, setInStock] = useState(false)
  const [sort, setSort] = useState('')
  const view = useStored('view', 'grid')

  let items = pool.filter(p =>
    (!prices.length || PRICES.some(([id, , test]) => prices.includes(id) && test(p.variants[0].p))) &&
    (!tags.length || tags.some(t => p.tags.includes(t))) &&
    (!inStock || p.variants.some((_, i) => stockOf(p, i) > 0)))
  if (sort) items = [...items].sort(SORTS[sort]) // default keeps the given order (best match first)

  return (
    <div className="list-layout">
      <aside className="filters">
        <h4>Price</h4>
        {PRICES.map(([id, label]) => <label key={id}><input type="checkbox" checked={prices.includes(id)} onChange={() => setPrices(toggle(prices, id))} /> {label}</label>)}
        <h4>Diet / type</h4>
        {TAGS.map(t => <label key={t}><input type="checkbox" checked={tags.includes(t)} onChange={() => setTags(toggle(tags, t))} /> {t}</label>)}
        <h4>Availability</h4>
        <label><input type="checkbox" checked={inStock} onChange={e => setInStock(e.target.checked)} /> In stock only</label>
      </aside>
      <div>
        <div className="toolbar">
          <b>{items.length} product{items.length === 1 ? '' : 's'}</b>
          <div className="tb-r">
            <div className="vt-tog" role="group" aria-label="Layout">
              {Object.entries(VIEWS).map(([key, [label, shape]]) => (
                <button type="button" key={key} className={view === key ? 'on' : ''} title={label} aria-label={label} aria-pressed={view === key} onClick={() => set('view', key)}>
                  <svg viewBox="0 0 24 24" fill="currentColor">{shape}</svg>
                </button>
              ))}
            </div>
            <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort">
              <option value="">Sort: {defaultSortLabel}</option>
              <option value="pl">Price: Low to high</option>
              <option value="ph">Price: High to low</option>
              <option value="az">Name: A to Z</option>
              <option value="rt">Top rated</option>
            </select>
          </div>
        </div>
        <div className={'grid' + (view === 'grid' ? '' : ' ' + view)}>
          {items.length ? items.map(p => <ProductCard key={p.id} product={p} />) : (
            <div className="empty" style={{ gridColumn: '1/-1' }}><h3>No products found</h3><p>Try clearing a filter or searching for something else.</p></div>
          )}
        </div>
      </div>
    </div>
  )
}
