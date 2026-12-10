import { Link } from 'react-router-dom'
import ProductImage from '../components/ProductImage.jsx'
import { cart, wish, prod } from '../lib/shop.js'
import { useStored, EMPTY_LIST } from '../lib/store.js'
import { inr } from '../lib/format.js'
import useTitle from '../lib/useTitle.js'

export default function Wishlist() {
  useTitle('Wishlist')
  const items = useStored('wish', EMPTY_LIST).map(prod).filter(Boolean)
  const move = id => { if (cart.add(id)) wish.remove(id) }
  return (
    <div className="wrap">
      <div className="page-h"><h1>My wishlist</h1><p style={{ color: 'var(--mute)' }}>Products you saved for later</p></div>
      <div style={{ paddingBottom: 30 }}>
        {!items.length ? (
          <div className="empty"><h3>Your wishlist is empty</h3><p>Tap the heart on any product to save it here.</p><Link className="btn" style={{ marginTop: 14 }} to="/shop?c=all">Browse products</Link></div>
        ) : (
          <div className="grid">
            {items.map(p => (
              <div className="card" key={p.id}>
                <Link to={`/product/${p.id}`} className="img"><ProductImage product={p} /></Link>
                <div className="body">
                  <h3>{p.name}</h3>
                  <div className="price">{inr(p.variants[0].p)} <span className="meta">· {p.variants[0].w}</span></div>
                  <div className="row">
                    <button className="btn sm" onClick={() => move(p.id)}>Move to cart</button>
                    <button className="rm" onClick={() => wish.remove(p.id)}>Remove</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
