import Icon from './Icon.jsx'

/* 1 … 4 5 6 … 12: always the first, last and current pages with one neighbour each side. */
function pageList(current, total) {
  const keep = [...new Set([1, total, current - 1, current, current + 1])].filter(n => n >= 1 && n <= total).sort((a, b) => a - b)
  const out = []
  keep.forEach((n, i) => {
    if (i && n - keep[i - 1] > 1) out.push(n - keep[i - 1] === 2 ? n - 1 : '…' + n)
    out.push(n)
  })
  return out
}

export default function Pagination({ page, pages, onPage }) {
  if (pages < 2) return null
  return (
    <nav className="pager" aria-label="Pagination">
      <button type="button" className="pg-step" disabled={page === 1} onClick={() => onPage(page - 1)} aria-label="Previous page">
        <Icon name="prev" size={20} /><span>Previous</span>
      </button>
      <span className="pg-of" aria-hidden="true">Page {page} of {pages}</span>
      <ol className="pg-nums">
        {pageList(page, pages).map(n => typeof n === 'string'
          ? <li key={n} className="pg-gap" aria-hidden="true">…</li>
          : <li key={n}><button type="button" className={n === page ? 'on' : ''} aria-current={n === page ? 'page' : undefined} aria-label={`Page ${n}`} onClick={() => onPage(n)}>{n}</button></li>)}
      </ol>
      <button type="button" className="pg-step" disabled={page === pages} onClick={() => onPage(page + 1)} aria-label="Next page">
        <span>Next</span><Icon name="next" size={20} />
      </button>
    </nav>
  )
}
