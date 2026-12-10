import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useStored, get, set, del, EMPTY_LIST, EMPTY_OBJ } from '../lib/store.js'
import { toast } from '../lib/toast.js'
import useTitle from '../lib/useTitle.js'

const BLANK = { name: '', pin: '', line: '', city: '', state: 'Karnataka' }

function Account({ user, onLogout }) {
  const addresses = useStored('addresses', EMPTY_LIST)
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email || '')
  const [address, setAddress] = useState(BLANK)
  const field = key => ({ value: address[key], onChange: e => setAddress({ ...address, [key]: e.target.value }) })

  const save = () => {
    const updated = { ...user, name: name.trim() || user.name, email: email.trim() }
    set('user', updated)
    set('users', { ...get('users', EMPTY_OBJ), [user.phone]: updated })
    toast('Profile saved ✓')
  }
  const addAddress = () => {
    const a = Object.fromEntries(Object.entries(address).map(([k, v]) => [k, v.trim()]))
    if (!a.name || !/^\d{6}$/.test(a.pin) || !a.line || !a.city) return toast('Fill all fields (6-digit pincode)')
    set('addresses', [...addresses, a])
    setAddress(BLANK)
    toast('Address saved ✓')
  }

  return (
    <div className="wrap">
      <div className="page-h"><h1>My account</h1></div>
      <div className="two">
        <div>
          <div className="box">
            <h3>Personal details</h3>
            <div className="fg">
              <div><label className="l" htmlFor="n">Name</label><input id="n" value={name} onChange={e => setName(e.target.value)} /></div>
              <div><label className="l" htmlFor="p">Mobile</label><input id="p" value={user.phone} disabled /></div>
              <div className="full"><label className="l" htmlFor="e">Email</label><input id="e" type="email" value={email} onChange={e => setEmail(e.target.value)} /></div>
            </div>
            <button className="btn sm" style={{ marginTop: 12 }} onClick={save}>Save changes</button>
          </div>
          <div className="box">
            <h3>Saved addresses</h3>
            {!addresses.length && <p style={{ color: 'var(--mute)' }}>No saved addresses yet.</p>}
            {addresses.map((a, i) => (
              <div className="addr" key={i}>
                <div><b>{a.name}</b><br />{a.line}, {a.city}, {a.state} – {a.pin}</div>
                <button className="rm" onClick={() => set('addresses', addresses.filter((_, k) => k !== i))}>Remove</button>
              </div>
            ))}
            <h4 style={{ margin: '14px 0 8px' }}>Add new address</h4>
            <div className="fg">
              <input placeholder="Name" aria-label="Name" {...field('name')} />
              <input placeholder="Pincode" aria-label="Pincode" maxLength="6" {...field('pin')} />
              <input className="full" placeholder="House no., street, area" aria-label="Street address" {...field('line')} />
              <input placeholder="City" aria-label="City" {...field('city')} />
              <input placeholder="State" aria-label="State" {...field('state')} />
            </div>
            <button className="btn sm ghost" style={{ marginTop: 12 }} onClick={addAddress}>Add address</button>
          </div>
        </div>
        <div>
          <div className="box">
            <h3>Quick links</h3>
            <p><Link to="/orders" style={{ color: 'var(--maroon)', fontWeight: 600 }}>My orders →</Link></p>
            <p style={{ marginTop: 8 }}><Link to="/wishlist" style={{ color: 'var(--maroon)', fontWeight: 600 }}>My wishlist →</Link></p>
            <button className="btn ghost block" style={{ marginTop: 16 }} onClick={onLogout}>Logout</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Profile() {
  useTitle('My profile')
  const navigate = useNavigate()
  const user = useStored('user', null)
  const [leaving, setLeaving] = useState(false)
  const logout = () => { setLeaving(true); del('user'); navigate('/', { replace: true }) }
  if (user) return <Account user={user} onLogout={logout} />
  return leaving ? null : <Navigate to="/login?next=/profile" replace />
}
