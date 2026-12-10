import ProductImage from './ProductImage.jsx'
import { COMBOS } from '../data/catalog.js'
import { addCombo, comboWas, prod } from '../lib/shop.js'
import { inr } from '../lib/format.js'

export default function Combos({ pictures = false }) {
  return (
    <div className="combo">
      {COMBOS.map(c => (
        <div className="c" key={c.id}>
          {pictures && <div className="th3">{c.items.map(id => <ProductImage key={id} product={prod(id)} />)}</div>}
          <h3>{c.name}</h3>
          <p>{c.desc}</p>
          <p className="price">{inr(c.price)}{comboWas(c) > c.price && <> <s>{inr(comboWas(c))}</s></>}</p>
          <button className="btn" onClick={() => addCombo(c)}>Add combo to cart</button>
        </div>
      ))}
    </div>
  )
}
