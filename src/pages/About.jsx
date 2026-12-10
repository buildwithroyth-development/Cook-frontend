import { useState } from 'react'
import { DEF_CONTENT } from '../data/catalog.js'
import { get, set, EMPTY_LIST } from '../lib/store.js'
import { toast } from '../lib/toast.js'
import useTitle from '../lib/useTitle.js'

const BLANK = { n: '', c: '', t: '' }

export default function About() {
  useTitle('About, Contact & FAQ')
  const { about, contact, faq } = DEF_CONTENT
  const [message, setMessage] = useState(BLANK)
  const field = key => ({ value: message[key], onChange: e => setMessage({ ...message, [key]: e.target.value }) })
  const send = () => {
    if (!message.n.trim() || !message.t.trim()) return toast('Please fill your name and message')
    set('messages', [message, ...get('messages', EMPTY_LIST)])
    setMessage(BLANK)
    toast('Message sent ✓ We will get back to you soon')
  }
  return (
    <div className="wrap" style={{ paddingBottom: 30 }}>
      <section id="about" className="blk">
        <div className="sec-h"><h2>About Cook with Sangeetha</h2><p>{about.sub}</p></div>
        <div className="box"><p>{about.p1}</p><p style={{ marginTop: 10 }}>{about.p2}</p></div>
        <div className="why" style={{ marginTop: 20 }}>
          <div><span>🌿</span><b>Natural ingredients</b><p>No added colour or preservatives</p></div>
          <div><span>👩‍🍳</span><b>Home recipes</b><p>Traditional taste, tested at home</p></div>
          <div><span>✅</span><b>FSSAI licensed</b><p>Licence 11226333000163</p></div>
        </div>
      </section>
      <section id="contact" className="blk">
        <div className="sec-h"><h2>Contact us</h2><p>We usually reply within one working day</p></div>
        <div className="two" style={{ paddingBottom: 0 }}>
          <div className="box">
            <h3>Send us a message</h3>
            <div className="fg">
              <input placeholder="Your name" aria-label="Your name" {...field('n')} />
              <input placeholder="Phone or email" aria-label="Phone or email" {...field('c')} />
              <textarea className="full" rows="4" placeholder="How can we help?" aria-label="Message" {...field('t')} />
            </div>
            <button className="btn" style={{ marginTop: 12 }} onClick={send}>Send message</button>
          </div>
          <div className="box">
            <h3>Reach us</h3>
            <p>📞 <b>{contact.phone}</b></p>
            <p style={{ marginTop: 6 }}>✉ {contact.email}</p>
            <p style={{ marginTop: 6 }}>📍 {contact.address}</p>
            <a className="btn alt block" style={{ marginTop: 14 }} href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
          </div>
        </div>
      </section>
      <section id="faq" className="blk faq">
        <div className="sec-h"><h2>Frequently asked questions</h2></div>
        {faq.map((f, i) => <details key={f.q} open={i === 0}><summary>{f.q}</summary><p>{f.a}</p></details>)}
      </section>
    </div>
  )
}
