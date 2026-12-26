import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import ProductImage from './ProductImage.jsx'
import Icon from './Icon.jsx'
import { onAdded } from '../lib/toast.js'
import { prod, totals } from '../lib/shop.js'
import { inr } from '../lib/format.js'

function Sheet({ item, onClose }) {
  const navigate = useNavigate()
  const dialog = useRef(null)
  useEffect(() => { dialog.current.showModal() }, [])
  const product = prod(item.id)
  const { L, goods } = totals()
  const count = L.reduce((a, x) => a + x.q, 0)
  const close = () => dialog.current.close()
  return (
    <dialog className="added" ref={dialog} aria-labelledby="added-title" onClose={() => setTimeout(onClose, 200)} onClick={e => { if (e.target === dialog.current) close() }}>
      <div className="added-in">
        <p className="added-ok"><i><Icon name="check" size={20} /></i>Added to your cart</p>
        <div className="added-item">
          {product && <ProductImage product={product} />}
          <div><h2 id="added-title">{item.name}</h2>{item.w && <p><b>{item.q} × {item.w}</b></p>}<p>Your cart: {count} item{count === 1 ? '' : 's'} · <b>{inr(goods)}</b></p></div>
        </div>
        {item.note && <p className="added-note">{item.note}</p>}
        <button type="button" className="btn block" autoFocus onClick={() => { onClose(); navigate('/cart') }}>Go to cart<Icon name="arrow" size={20} /></button>
        <button type="button" className="btn ghost block" onClick={close}>Keep shopping</button>
      </div>
    </dialog>
  )
}

/* Shown after something is added, so the way to the cart is never missed. */
export default function AddedToCart() {
  const { pathname } = useLocation()
  const [item, setItem] = useState(null)
  useEffect(() => onAdded(setItem), [])
  useEffect(() => setItem(null), [pathname])
  if (!item || pathname === '/cart' || pathname === '/checkout') return null
  return <Sheet item={item} onClose={() => setItem(null)} />
}
