import { Fragment } from 'react'
import ProductImage from './ProductImage.jsx'
import { COMBOS } from '../data/catalog.js'
import { addCombo, comboWas, missingFromCombo, prod, stockOf } from '../lib/shop.js'
import { useStored, EMPTY_LIST } from '../lib/store.js'
import { inr } from '../lib/format.js'

// Used on the home page and the Offers page.
export default function Combos() {
  useStored('cart', EMPTY_LIST)
  if (!COMBOS.length) return <p className="meta">No combo packs right now. New ones show up here as soon as the kitchen adds them.</p>
  return (
    <div className="combo">
      {COMBOS.map(c => {
        const was = comboWas(c)
        const missing = missingFromCombo(c)
        const soldOut = missing.some(id => stockOf(prod(id), 0) < 1)
        return (
          <article className="c" key={c.id}>
            <div className="combo-pics" aria-hidden="true">
              {c.items.map((id, i) => (
                <Fragment key={id}>
                  {i > 0 && <span>+</span>}
                  <ProductImage product={prod(id)} />
                </Fragment>
              ))}
            </div>
            <h3>{c.name}</h3>
            <ul>{c.items.map(id => <li key={id}>{prod(id).name} <span className="combo-w">{prod(id).variants[0].w}</span></li>)}</ul>
            <div className="combo-price">
              <b>{inr(c.price)}</b>
              {was > c.price && <><s>{inr(was)}</s><em>Save {inr(was - c.price)}</em></>}
            </div>
            <button className="btn" disabled={soldOut || !missing.length} onClick={() => addCombo(c)}>
              {soldOut ? 'Sold out for now' : missing.length ? 'Add combo to cart' : 'In your cart ✓'}
            </button>
          </article>
        )
      })}
    </div>
  )
}
