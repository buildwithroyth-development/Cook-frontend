import { Link, useSearchParams } from 'react-router-dom'
import Listing from '../components/Listing.jsx'
import { CATS, PRODUCTS } from '../data/catalog.js'
import { category } from '../lib/shop.js'
import { IMG } from '../lib/images.js'
import { inr } from '../lib/format.js'
import useTitle from '../lib/useTitle.js'

export default function Shop() {
  const [params] = useSearchParams()
  const cat = category(params.get('c'))
  const slug = cat ? cat.slug : 'all'
  const title = cat ? cat.name : 'All products'
  const pool = cat ? PRODUCTS.filter(p => p.cat === cat.slug) : PRODUCTS
  const rating = (pool.reduce((a, p) => a + Number(p.rating), 0) / pool.length).toFixed(1)
  useTitle(title)

  return (
    <div className="wrap">
      <div className="crumb"><Link to="/">Home</Link> › <span>{title}</span></div>
      <div className="page-h cat-hero">
        <h1>{title}</h1>
        <p className="meta" id="sub">{cat ? 'Freshly made in small batches in Bangalore' : 'Browse our full range of homestyle masalas, mixes, podis and more'}</p>
        <div className="pills">
          <span><b>{pool.length}</b> products</span>
          <span>From <b>{inr(Math.min(...pool.map(p => p.variants[0].p)))}</b></span>
          <span>★ <b>{rating}</b> average rating</span>
        </div>
      </div>
      <div className="chipbar">
        {[{ slug: 'all', name: 'All products' }, ...CATS].map(c => (
          <Link key={c.slug} to={`/shop?c=${c.slug}`} className={c.slug === slug ? 'on' : ''}>
            <i>{c.slug === 'all' ? <b>All</b> : c.img ? <img src={IMG(c.img)} alt="" loading="lazy" /> : <span className="emo">{c.icon}</span>}</i>
            <span>{c.name}</span>
          </Link>
        ))}
      </div>
      <Listing key={slug} pool={pool} defaultSortLabel="Featured" />
    </div>
  )
}
