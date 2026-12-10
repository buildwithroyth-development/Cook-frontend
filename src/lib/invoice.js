import { prod } from './shop.js'
import { inr } from './format.js'

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

export function downloadInvoice(o) {
  const rows = o.items.map(i => {
    const p = prod(i.id), v = p.variants[i.v]
    return `<tr><td>${esc(p.name)} (${esc(v.w)})</td><td>${i.q}</td><td>${inr(v.p)}</td><td>${inr(v.p * i.q)}</td></tr>`
  }).join('')
  const html = `<html><head><meta charset="utf-8"><title>Invoice ${esc(o.id)}</title><style>body{font-family:Arial;padding:30px}table{width:100%;border-collapse:collapse;margin:16px 0}td,th{border:1px solid #ccc;padding:8px;text-align:left}</style></head><body><h2>Cook with Sangeetha Masala</h2><p>Kalyan Nagar, Bangalore 560043 · GST 29BQRPS5424E1ZC · FSSAI 11226333000163</p><h3>Tax invoice ${esc(o.id)}</h3><p>Date: ${esc(o.date)}<br>Bill to: ${esc(o.name)}, ${esc(o.addr)}</p><table><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr>${rows}</table><p>Delivery: ${inr(o.ship)} · Discount: ${inr(o.disc || 0)}</p><h3>Total: ${inr(o.total)} (inclusive of GST)</h3><p>Payment: ${esc(o.pay)}</p><p><i>Demo invoice</i></p></body></html>`
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
  a.download = `invoice-${o.id}.html`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
