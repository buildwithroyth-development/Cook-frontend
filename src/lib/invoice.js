/* Tax invoice for an order: a single self-contained A4 HTML file (logo embedded),
   ready to print or "Save as PDF" from the browser. */
import { prod } from './shop.js'
import { IMG } from './images.js'
import { DEF_CONTENT, LOGO } from '../data/catalog.js'

const SELLER = {
  name: 'Cook with Sangeetha Masala',
  gstin: '29BQRPS5424E1ZC',
  fssai: '11226333000163',
}
const PAY_LABEL = { COD: 'Cash on delivery', UPI: 'UPI', Card: 'Credit / Debit card' }

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const money = n => '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const longDate = iso => {
  const d = new Date(iso + 'T00:00:00')
  return isNaN(d) ? esc(iso) : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

/* 1,25,430 -> "One Lakh Twenty-Five Thousand Four Hundred Thirty" (Indian numbering) */
const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen']
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']
const twoDigits = n => n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '')
const threeDigits = n => [n >= 100 ? ONES[Math.floor(n / 100)] + ' Hundred' : '', twoDigits(n % 100)].filter(Boolean).join(' ')
function inWords(amount) {
  let n = Math.floor(amount)
  const paise = Math.round((amount - n) * 100)
  if (n === 0 && !paise) return 'Zero Rupees Only'
  const parts = []
  for (const [size, name] of [[1e7, 'Crore'], [1e5, 'Lakh'], [1e3, 'Thousand']]) {
    if (n >= size) { parts.push(threeDigits(Math.floor(n / size)) + ' ' + name); n %= size }
  }
  if (n) parts.push(threeDigits(n))
  return 'Rupees ' + parts.join(' ') + (paise ? ' and ' + twoDigits(paise) + ' Paise' : '') + ' Only'
}

/* the logo as a data URL, so it still shows when the saved file is opened offline */
async function logoDataUrl() {
  try {
    const blob = await (await fetch(IMG(LOGO))).blob()
    return await new Promise(resolve => { const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = () => resolve(''); r.readAsDataURL(blob) })
  } catch { return '' }
}

export function invoiceHtml(o, logo = '') {
  const { contact } = DEF_CONTENT
  const lines = o.items.flatMap(i => {
    const p = prod(i.id), v = p?.variants[i.v]
    if (!v) return []
    const rate = i.price ?? v.p // price saved with the order; older orders fall back to the catalogue price
    return [{ name: p.name, pack: v.w, q: i.q, rate, amount: rate * i.q }]
  })
  const sub = lines.reduce((a, l) => a + l.amount, 0)
  const disc = o.disc || 0, ship = o.ship || 0
  const total = o.total ?? sub - disc + ship
  const qty = lines.reduce((a, l) => a + l.q, 0)
  const paid = o.pay !== 'COD'
  const invNo = 'INV-' + String(o.id).replace(/^CWS-/, '')

  const rows = lines.map((l, k) => `
      <tr>
        <td class="c">${k + 1}</td>
        <td><b>${esc(l.name)}</b></td>
        <td>${esc(l.pack)}</td>
        <td class="c">${l.q}</td>
        <td class="r">${money(l.rate)}</td>
        <td class="r">${money(l.amount)}</td>
      </tr>`).join('')

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Invoice ${esc(invNo)} · ${esc(SELLER.name)}</title>
<style>
  @page{size:A4;margin:12mm}
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:"Segoe UI",Roboto,Arial,sans-serif;color:#231A16;background:#EFE9E1;font-size:13px;line-height:1.5;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .sheet{max-width:210mm;margin:24px auto;background:#fff;box-shadow:0 10px 30px rgba(0,0,0,.12)}
  .band{height:8px;background:linear-gradient(90deg,#7A1F2B,#4E1119 70%,#F0B323 70%)}
  .pad{padding:30px 36px}
  .top{display:flex;justify-content:space-between;gap:24px;align-items:flex-start}
  .brand{display:flex;gap:14px;align-items:center}
  .brand img{width:64px;height:64px;border-radius:50%;box-shadow:0 0 0 3px #F0B323}
  .brand h1{font-family:Georgia,"Times New Roman",serif;font-weight:400;font-size:22px;color:#4E1119;line-height:1.2}
  .brand p{font-size:11.5px;color:#55483F;margin-top:2px;max-width:300px}
  .title{text-align:right}
  .title h2{font-size:24px;letter-spacing:.18em;color:#7A1F2B;font-weight:800}
  .title table{margin-left:auto;margin-top:8px;border-collapse:collapse}
  .title td{padding:1px 0 1px 14px;font-size:12px}
  .title td:first-child{color:#55483F}
  .title td:last-child{font-weight:700;text-align:right}
  .ids{display:flex;gap:18px;flex-wrap:wrap;margin-top:16px;padding:10px 14px;background:#FDF3DC;border-radius:8px;font-size:11.5px}
  .ids b{color:#4E1119}
  .parties{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:22px}
  .party{border:1px solid #E9DDC2;border-radius:10px;padding:14px 16px}
  .party h3{font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:#7A1F2B;margin-bottom:6px}
  .party .nm{font-weight:700;font-size:14px}
  .party p{color:#3E342D}
  table.items{width:100%;border-collapse:collapse;margin-top:22px}
  .items th{background:#4E1119;color:#fff;font-size:11px;letter-spacing:.06em;text-transform:uppercase;padding:9px 10px;text-align:left}
  .items th:first-child{border-radius:8px 0 0 0}.items th:last-child{border-radius:0 8px 0 0}
  .items td{padding:10px;border-bottom:1px solid #EFE6D6;vertical-align:top}
  .items tbody tr:nth-child(even) td{background:#FCF9F4}
  .c{text-align:center}.r{text-align:right;white-space:nowrap}
  .items th.c{text-align:center}.items th.r{text-align:right}
  .bottom{display:grid;grid-template-columns:1fr 290px;gap:24px;margin-top:18px;align-items:start}
  .words{font-size:12px;color:#3E342D}
  .words b{display:block;font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:#7A1F2B;margin-bottom:4px}
  .words p+b{margin-top:14px}
  .sum{width:100%;border-collapse:collapse}
  .sum td{padding:6px 0}
  .sum td:last-child{text-align:right;white-space:nowrap}
  .sum .save td{color:#1F6B3A}
  .sum .grand td{border-top:2px solid #4E1119;padding-top:10px;font-size:17px;font-weight:800;color:#4E1119}
  .sum .note td{font-size:11px;color:#55483F;padding-top:2px}
  .stamp{display:inline-block;margin-top:12px;padding:5px 14px;border-radius:999px;font-weight:800;font-size:11px;letter-spacing:.12em;text-transform:uppercase}
  .stamp.paid{background:#E3F4E8;color:#1F6B3A;border:1px solid #9ED3AE}
  .stamp.due{background:#FFF1CC;color:#7A5300;border:1px solid #F0C96A}
  .foot{margin-top:28px;padding-top:16px;border-top:1px dashed #D8CBB5;display:flex;justify-content:space-between;gap:20px;font-size:11.5px;color:#55483F}
  .foot .thanks{font-family:Georgia,serif;font-size:16px;color:#4E1119}
  .sign{text-align:right}
  .sign b{display:block;color:#231A16;margin-top:26px}
  .legal{text-align:center;font-size:10.5px;color:#7B6E63;padding:10px 36px 18px}
  .tools{text-align:center;margin:18px auto 0}
  .tools button{font:inherit;font-weight:700;cursor:pointer;border:0;border-radius:999px;padding:11px 26px;background:#7A1F2B;color:#fff;font-size:14px}
  @media print{body{background:#fff}.sheet{margin:0;box-shadow:none;max-width:none}.tools{display:none}}
  @media(max-width:640px){.pad{padding:22px 18px}.top,.foot{flex-direction:column}.title{text-align:left}.title table{margin-left:0}.parties,.bottom{grid-template-columns:1fr}.items th:nth-child(3),.items td:nth-child(3){display:none}}
</style></head>
<body>
<div class="tools"><button onclick="window.print()">Print / Save as PDF</button></div>
<div class="sheet">
  <div class="band"></div>
  <div class="pad">
    <div class="top">
      <div class="brand">
        ${logo ? `<img src="${logo}" alt="">` : ''}
        <div>
          <h1>${esc(SELLER.name)}</h1>
          <p>${esc(contact.address)}</p>
          <p>${esc(contact.phone)} · ${esc(contact.email)}</p>
        </div>
      </div>
      <div class="title">
        <h2>TAX INVOICE</h2>
        <table>
          <tr><td>Invoice no.</td><td>${esc(invNo)}</td></tr>
          <tr><td>Invoice date</td><td>${longDate(o.date)}</td></tr>
          <tr><td>Order no.</td><td>${esc(o.id)}</td></tr>
        </table>
      </div>
    </div>
    <div class="ids"><span>GSTIN: <b>${SELLER.gstin}</b></span><span>FSSAI Lic. No.: <b>${SELLER.fssai}</b></span></div>

    <div class="parties">
      <div class="party">
        <h3>Billed &amp; shipped to</h3>
        <p class="nm">${esc(o.name)}</p>
        <p>${esc(o.addr)}</p>
        ${o.phone ? `<p>Phone: +91 ${esc(String(o.phone).replace(/^\+?91/, ''))}</p>` : ''}
        ${o.email ? `<p>${esc(o.email)}</p>` : ''}
      </div>
      <div class="party">
        <h3>Payment</h3>
        <p class="nm">${esc(PAY_LABEL[o.pay] || o.pay)}</p>
        <p>${paid ? 'Paid online in full' : 'To be paid in cash when the order is delivered'}</p>
        ${o.express ? '<p>Delivery: Express (1–2 working days)</p>' : '<p>Delivery: Standard (3–5 working days)</p>'}
        <span class="stamp ${paid ? 'paid' : 'due'}">${paid ? 'Paid' : 'Payment due on delivery'}</span>
      </div>
    </div>

    <table class="items">
      <thead><tr><th class="c">#</th><th>Item</th><th>Pack</th><th class="c">Qty</th><th class="r">Rate</th><th class="r">Amount</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>

    <div class="bottom">
      <div class="words">
        <b>Amount in words</b>
        <p>${inWords(total)}</p>
        <b>Note</b>
        <p>All prices are inclusive of GST. For questions about this order, call ${esc(contact.phone)} or write to ${esc(contact.email)} with your order number.</p>
      </div>
      <div>
        <table class="sum">
          <tr><td>Subtotal (${qty} item${qty === 1 ? '' : 's'})</td><td>${money(sub)}</td></tr>
          ${disc > 0 ? `<tr class="save"><td>Coupon discount${o.coupon ? ` (${esc(o.coupon)})` : ''}</td><td>− ${money(disc)}</td></tr>` : ''}
          <tr><td>Delivery charges</td><td>${ship ? money(ship) : 'FREE'}</td></tr>
          <tr class="grand"><td>Total</td><td>${money(total)}</td></tr>
          <tr class="note"><td colspan="2">Inclusive of all taxes</td></tr>
        </table>
      </div>
    </div>

    <div class="foot">
      <div><p class="thanks">Thank you for shopping with us!</p><p>Homemade in small batches in Bangalore.</p></div>
      <div class="sign">For ${esc(SELLER.name)}<b>Authorised signatory</b></div>
    </div>
  </div>
  <p class="legal">This is a computer-generated invoice and does not need a physical signature.</p>
</div>
</body></html>`
}

export async function downloadInvoice(o) {
  const html = invoiceHtml(o, await logoDataUrl())
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
  a.download = `Invoice-${String(o.id).replace(/^CWS-/, 'INV-')}.html`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
