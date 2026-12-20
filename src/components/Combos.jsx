import { Fragment } from 'react'
import ProductImage from './ProductImage.jsx'
import { COMBOS } from '../data/catalog.js'
import { addCombo, comboWas, prod } from '../lib/shop.js'
import { inr } from '../lib/format.js'

// Used on the home page and the Offers page.
export default function Combos() {
  return (
    <div className="combo">
      {COMBOS.map(c => {
        const was = comboWas(c)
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
            <ul>{c.items.map(id => <li key={id}>{prod(id).name}</li>)}</ul>
            <div className="combo-price">
              <b>{inr(c.price)}</b>
              {was > c.price && <><s>{inr(was)}</s><em>Save {inr(was - c.price)}</em></>}
            </div>
            <button className="btn" onClick={() => addCombo(c)}>Add combo to cart</button>
          </article>
        )
      })}
    </div>
  )
}
