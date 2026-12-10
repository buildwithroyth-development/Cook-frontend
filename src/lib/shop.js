/* Cart, wishlist, coupons, stock and orders. All client-side for now. */
import { PRODUCTS, CATS, COUPONS, byName } from '../data/catalog.js'
import { get, set, del, EMPTY_LIST, EMPTY_OBJ } from './store.js'
import { inr } from './format.js'
import { toast } from './toast.js'

export const FREE_ABOVE = 499
const DELIVERY_FEE = 50
export const EXPRESS_FEE = 60

export const prod = id => PRODUCTS.find(p => p.id === Number(id))
export const category = slug => CATS.find(c => c.slug === slug)

/* ---- stock: sample figures minus what this browser has ordered ---- */
export const stockOf = (p, v = 0) => Math.max(0, p.stock[v] - (get('sold', EMPTY_OBJ)[p.id + ':' + v] || 0))

/* ---- cart: [{id, v, q}] ---- */
const getCart = () => get('cart', EMPTY_LIST)
const find = (id, v) => getCart().find(x => x.id === id && x.v === v)
export const qtyInCart = (id, v = 0) => find(id, v)?.q || 0

export const cart = {
  /* Returns true when at least one unit was added. */
  add(id, v = 0, q = 1, message = 'Added to cart ✓') {
    const p = prod(id)
    if (!p) return false
    const have = qtyInCart(id, v), max = stockOf(p, v), next = Math.min(max, have + q)
    if (next <= have) { toast(max ? `Only ${max} in stock` : 'Out of stock'); return false }
    set('cart', have ? getCart().map(x => x.id === id && x.v === v ? { ...x, q: next } : x) : [...getCart(), { id, v, q: next }])
    toast(next < have + q ? `Only ${max} in stock` : message)
    return true
  },
  set(id, v, q) {
    const max = stockOf(prod(id), v)
    if (q > max) { toast(`Only ${max} in stock`); return }
    set('cart', getCart().map(x => x.id === id && x.v === v ? { ...x, q } : x).filter(x => x.q > 0))
  },
  remove(id, v) { set('cart', getCart().filter(x => !(x.id === id && x.v === v))) },
  clear() { set('cart', []); del('coupon') },
}

export const addCombo = combo => {
  const added = combo.items.map(id => cart.add(id, 0, 1))
  if (added.every(Boolean)) toast('Combo added to cart ✓')
}
export const comboWas = c => c.items.reduce((a, id) => a + (prod(id)?.variants[0].p || 0), 0)

/* ---- wishlist ---- */
export const wish = {
  toggle(id) {
    const w = get('wish', EMPTY_LIST), on = w.includes(id)
    set('wish', on ? w.filter(x => x !== id) : [...w, id])
    toast(on ? 'Removed from wishlist' : 'Added to wishlist ♥')
  },
  remove(id) { set('wish', get('wish', EMPTY_LIST).filter(x => x !== id)) },
}

/* ---- coupons and totals ---- */
export const activeCoupons = () => COUPONS.filter(c => c.active)

export function applyCoupon(code) {
  const c = activeCoupons().find(k => k.code === String(code || '').trim().toUpperCase())
  if (!c) { toast('Invalid or expired coupon'); return false }
  set('coupon', c.code)
  toast(`Coupon ${c.code} applied`)
  return true
}

export const cartLines = () => getCart().flatMap(x => {
  const p = prod(x.id), variant = p?.variants[x.v]
  return variant ? [{ ...x, p, variant, price: variant.p }] : []
})

export function totals({ express = false } = {}) {
  const L = cartLines(), sub = L.reduce((a, x) => a + x.price * x.q, 0), code = get('coupon', null)
  let disc = 0, shipFree = false, note = ''
  if (code) {
    const c = activeCoupons().find(k => k.code === code)
    if (!c) note = 'Invalid or expired coupon'
    else if (sub < c.min) note = `Add ${inr(c.min - sub)} more to use ${c.code}`
    else if (c.type === 'percent') disc = Math.min(Math.round(sub * c.value / 100), c.max || Infinity)
    else if (c.type === 'flat') disc = c.value
    else shipFree = true
  }
  const ship = sub === 0 ? 0 : (sub >= FREE_ABOVE || shipFree ? 0 : DELIVERY_FEE) + (express ? EXPRESS_FEE : 0)
  return { L, sub, disc, ship, total: sub - disc + ship, coupon: note ? null : code, note }
}

/* ---- orders ---- */
export function finalizeOrder(order) {
  const sold = { ...get('sold', EMPTY_OBJ) }
  order.items.forEach(i => { sold[i.id + ':' + i.v] = (sold[i.id + ':' + i.v] || 0) + i.q })
  set('sold', sold)
  set('orders', [order, ...get('orders', EMPTY_LIST)])
  del('pending')
  cart.clear()
}

export const newOrderId = () => 'CWS-' + (10000 + Math.floor(Math.random() * 89999))

/* Two sample orders so "My orders" is not empty in the demo. */
export function seedOrders() {
  if (get('orders', null)) return
  const make = (id, date, status, pay, items) => {
    const sub = items.reduce((a, i) => a + prod(i.id).variants[i.v].p * i.q, 0), ship = sub >= FREE_ABOVE ? 0 : DELIVERY_FEE
    return { id, date, status, pay, items, ship, disc: 0, total: sub + ship, name: 'Demo Customer', phone: '9876543210', addr: '12, 4th Cross, Kalyan Nagar, Bangalore 560043' }
  }
  set('orders', [
    make('CWS-10231', '2026-11-18', 'Delivered', 'UPI', [{ id: byName('Ragi Dosa Mix'), v: 0, q: 2 }, { id: byName('Idli Podi'), v: 0, q: 1 }]),
    make('CWS-10305', '2026-11-29', 'Shipped', 'COD', [{ id: byName('Sprouted Ragi Malt'), v: 0, q: 1 }, { id: byName('Sambar Powder'), v: 0, q: 2 }]),
  ])
}
