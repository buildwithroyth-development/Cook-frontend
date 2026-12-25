import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import Field from '../components/Field.jsx'
import { STATES, mobile, useForm } from '../lib/form.js'
import { addAddress, removeAddress, saveProfile, signOut } from '../lib/account.js'
import { useStored, EMPTY_LIST } from '../lib/store.js'
import { toast } from '../lib/toast.js'
import useTitle from '../lib/useTitle.js'

function Details({ user }) {
  const { form, bind, check, clean } = useForm({ name: user.name || '', phone: user.phone || '' })
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState('')
  const unchanged = clean.name === (user.name || '') && clean.phone === (user.phone || '')

  const save = async e => {
    e.preventDefault()
    const data = check()
    if (!data) return
    if (unchanged) return toast('Your details are already saved')
    setBusy(true); setFailed('')
    try { await saveProfile(data); toast('Profile saved ✓') } catch (err) { setFailed(err.message) }
    setBusy(false)
  }

  return (
    <form className="card" ref={form} onSubmit={save} noValidate>
      <header><Icon name="user" /><div><h2>Personal details</h2><p>Who we deliver to and call.</p></div></header>
      <div className="fg">
        <Field label="Full name" autoComplete="name" maxLength="80" {...bind('name')} />
        <Field label="Mobile number" hint="optional" prefix="+91" type="tel" autoComplete="tel-national" inputMode="numeric" placeholder="10 digits" {...bind('phone', mobile)} />
        <Field wide label="Email" hint="used to sign in, cannot be changed" id="email" type="email" value={user.email} disabled readOnly />
      </div>
      {failed && <p className="failed" role="alert">{failed}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
    </form>
  )
}

function AddressForm({ user, onClose }) {
  const blank = { name: user.name || '', line: '', city: '', state: 'Karnataka', pin: '' }
  const { form, bind, check, reset } = useForm(blank)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState('')

  const add = async e => {
    e.preventDefault()
    const data = check()
    if (!data) return
    setBusy(true); setFailed('')
    try { await addAddress(data); toast('Address saved ✓'); reset(blank); onClose?.() } catch (err) { setFailed(err.message) }
    setBusy(false)
  }

  return (
    <form className="newaddr" ref={form} onSubmit={add} noValidate>
      <h3>New address</h3>
      <div className="fg">
        <Field wide label="Name of the person receiving" autoComplete="name" maxLength="80" {...bind('name')} />
        <Field wide label="House number, street, area" autoComplete="street-address" maxLength="200" {...bind('line')} />
        <Field label="City" autoComplete="address-level2" maxLength="60" {...bind('city')} />
        <Field label="Pincode" autoComplete="postal-code" inputMode="numeric" maxLength="6" {...bind('pin', v => v.replace(/\D/g, ''))} />
        <Field wide label="State" autoComplete="address-level1" options={STATES} {...bind('state')} />
      </div>
      {failed && <p className="failed" role="alert">{failed}</p>}
      <div className="acts">
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save address'}</button>
        {onClose && <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>}
      </div>
    </form>
  )
}

/* Asks before an address is removed. */
function ConfirmRemove({ address, onClose }) {
  const dialog = useRef(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => { dialog.current.showModal() }, [])
  const remove = async () => {
    setBusy(true)
    try { await removeAddress(address.id); toast('Address removed') } catch (err) { toast(err.message) }
    onClose()
  }
  return (
    <dialog className="confirm" ref={dialog} onClose={onClose} aria-labelledby="rm-title">
      <h2 id="rm-title">Remove this address?</h2>
      <p><b>{address.name}</b><br />{address.line}, {address.city}, {address.state} – {address.pin}</p>
      <div className="acts">
        <button type="button" className="btn ghost" autoFocus onClick={onClose}>Keep it</button>
        <button type="button" className="btn danger" disabled={busy} onClick={remove}>{busy ? 'Removing…' : 'Remove'}</button>
      </div>
    </dialog>
  )
}

function Addresses({ user }) {
  const addresses = useStored('addresses', EMPTY_LIST)
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState(null)
  return (
    <section className="card">
      <header><Icon name="pin" /><div><h2>Saved addresses</h2><p>Pick one at checkout without typing it again.</p></div></header>
      {addresses.length > 0 && (
        <ul className="addrs">
          {addresses.map(a => (
            <li key={a.id}>
              <div><b>{a.name}</b>{a.line}<br />{a.city}, {a.state} – {a.pin}</div>
              <button type="button" className="bin" onClick={() => setRemoving(a)}><Icon name="trash" size={18} />Remove</button>
            </li>
          ))}
        </ul>
      )}
      {!addresses.length ? <AddressForm user={user} />
        : adding ? <AddressForm user={user} onClose={() => setAdding(false)} />
          : <button type="button" className="addnew" onClick={() => setAdding(true)}>+ Add a new address</button>}
      {removing && <ConfirmRemove address={removing} onClose={() => setRemoving(null)} />}
    </section>
  )
}

function Account({ user, onLogout }) {
  return (
    <div className="wrap acc">
      <div className="hello">
        <i aria-hidden="true">{(user.name || user.email)[0].toUpperCase()}</i>
        <div><h1>{user.name ? `Hello, ${user.name}` : 'My account'}</h1><p>{user.email}</p></div>
      </div>
      <div className="cols">
        <div><Details user={user} /><Addresses user={user} /></div>
        <aside className="card links">
          <Link to="/orders"><Icon name="jar" />My orders<Icon name="arrow" size={18} /></Link>
          <Link to="/wishlist"><Icon name="heart" />My wishlist<Icon name="arrow" size={18} /></Link>
          <button type="button" onClick={onLogout}>Logout</button>
        </aside>
      </div>
    </div>
  )
}

export default function Profile() {
  useTitle('My profile')
  const navigate = useNavigate()
  const user = useStored('user', null)
  const [leaving, setLeaving] = useState(false)
  const logout = () => { setLeaving(true); signOut(); toast('Signed out'); navigate('/', { replace: true }) }
  if (user) return <Account user={user} onLogout={logout} />
  return leaving ? null : <Navigate to="/login?next=/profile" replace />
}
