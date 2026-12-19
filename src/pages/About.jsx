import { useState } from 'react'
import { DEF_CONTENT } from '../data/catalog.js'
import { IMG } from '../lib/images.js'
import { telHref } from '../lib/format.js'
import { get, set, EMPTY_LIST } from '../lib/store.js'
import { toast } from '../lib/toast.js'
import WhatsAppIcon from '../components/WhatsAppIcon.jsx'
import Icon from '../components/Icon.jsx'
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
      <section id="about" className="blk story-top">
        <div>
          <h1>{about.sub}</h1>
          <p>{about.p1}</p>
          <p>{about.p2}</p>
          <ul className="assure">
            <li>No added colour or preservatives</li>
            <li>Recipes tested in our home kitchen</li>
            <li>FSSAI licence 11226333000163</li>
          </ul>
        </div>
        <img src={IMG('local/grind.jpg')} alt="Spices being ground by hand in a stone mortar" />
      </section>
      <section id="contact" className="contact" aria-labelledby="ctH">
        <div className="ct-head">
          <p className="eyebrow">Contact us</p>
          <h2 id="ctH">We would love to hear from you</h2>
          <p>Questions about an order, a product or bulk buying? Call, message or visit us. We usually reply within one working day.</p>
        </div>
        <div className="ct-grid">
          <div className="ct-cards">
            <a className="ct-card" href={telHref(contact.phone)}>
              <span className="ct-ic"><Icon name="phone" size={24} /></span>
              <span className="ct-tx"><small>Call us</small><b>{contact.phone}</b><em>Tap to call <Icon name="arrow" size={16} /></em></span>
            </a>
            <a className="ct-card wa-c" href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer">
              <span className="ct-ic"><WhatsAppIcon size={24} /></span>
              <span className="ct-tx"><small>WhatsApp</small><b>{contact.phone}</b><em>Start a chat <Icon name="arrow" size={16} /></em></span>
            </a>
            <a className="ct-card" href={`mailto:${contact.email}`}>
              <span className="ct-ic"><Icon name="mail" size={24} /></span>
              <span className="ct-tx"><small>Email</small><b>{contact.email}</b><em>Write to us <Icon name="arrow" size={16} /></em></span>
            </a>
            <div className="ct-card ct-addr">
              <span className="ct-ic"><Icon name="pin" size={24} /></span>
              <span className="ct-tx">
                <small>Visit us</small>
                <address>{contact.addressLines.map(line => <span key={line}>{line}</span>)}</address>
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.address)}`} target="_blank" rel="noopener noreferrer">Get directions <Icon name="arrow" size={16} /></a>
              </span>
            </div>
          </div>
          <form className="ct-form" onSubmit={e => { e.preventDefault(); send() }} noValidate>
            <h3>Send us a message</h3>
            <p>Fill in the form and we will call or email you back.</p>
            <label className="l" htmlFor="m-n">Your name</label>
            <input id="m-n" autoComplete="name" {...field('n')} />
            <label className="l" htmlFor="m-c">Phone or email</label>
            <input id="m-c" autoComplete="tel" {...field('c')} />
            <label className="l" htmlFor="m-t">How can we help?</label>
            <textarea id="m-t" rows="5" {...field('t')} />
            <button className="btn block">Send message</button>
          </form>
        </div>
      </section>
      <section id="faq" className="blk faq">
        <div className="sec-h"><h2>Frequently asked questions</h2></div>
        {faq.map((f, i) => <details key={f.q} open={i === 0}><summary>{f.q}</summary><p>{f.a}</p></details>)}
      </section>
    </div>
  )
}
