import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { get, set, EMPTY_OBJ } from '../lib/store.js'
import { toast } from '../lib/toast.js'
import useTitle from '../lib/useTitle.js'

export default function Login() {
  useTitle('Login')
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const requested = params.get('next') || ''
  const next = /^\/(?![/\\])/.test(requested) ? requested : '/profile' // in-app paths only
  const [step, setStep] = useState(1)
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')

  const login = user => { set('user', user); navigate(next, { replace: true }) }
  const send = e => {
    e.preventDefault()
    if (!/^\d{10}$/.test(phone)) return toast('Enter a valid 10-digit mobile number')
    setOtp('')
    setStep(2)
    toast('OTP sent (demo: 123456)')
  }
  const verify = e => {
    e.preventDefault()
    if (otp !== '123456') return toast('Wrong OTP. Demo OTP is 123456')
    const known = get('users', EMPTY_OBJ)[phone]
    if (known) login(known)
    else setStep(3)
  }
  const finish = e => {
    e.preventDefault()
    if (!name.trim()) return toast('Please enter your name')
    const user = { name: name.trim(), phone, email: email.trim() }
    set('users', { ...get('users', EMPTY_OBJ), [phone]: user })
    login(user)
  }

  return (
    <div className="wrap">
      <div className="otp-wrap box">
        {step === 1 && (
          <form onSubmit={send}>
            <h3>Login or sign up</h3>
            <p style={{ color: 'var(--mute)', marginBottom: 14 }}>Enter your mobile number. We will send a one-time password (OTP).</p>
            <label className="l" htmlFor="ph">Mobile number</label>
            <div style={{ display: 'flex', gap: 8 }}><input style={{ width: 70 }} value="+91" disabled /><input id="ph" maxLength="10" inputMode="numeric" placeholder="10-digit mobile number" value={phone} onChange={e => setPhone(e.target.value.trim())} /></div>
            <button className="btn block" style={{ marginTop: 14 }}>Send OTP</button>
            <p style={{ textAlign: 'center', margin: '14px auto 6px', color: 'var(--mute)' }}>or</p>
            <Link className="btn ghost block" to="/checkout">Continue as guest</Link>
            <p className="demo">Demo: any 10-digit number works. The OTP is <b>123456</b>.</p>
          </form>
        )}
        {step === 2 && (
          <form onSubmit={verify}>
            <h3>Enter OTP</h3>
            <p style={{ color: 'var(--mute)', marginBottom: 14 }}>We sent a 6-digit code to +91 {phone}. <button type="button" className="lnk" onClick={() => setStep(1)}>Change</button></p>
            <input aria-label="OTP" maxLength="6" inputMode="numeric" placeholder="······" style={{ letterSpacing: '.5em', textAlign: 'center', fontSize: '1.4rem' }} value={otp} onChange={e => setOtp(e.target.value)} />
            <button className="btn block" style={{ marginTop: 14 }}>Verify and continue</button>
            <p className="demo">Demo OTP: <b>123456</b></p>
          </form>
        )}
        {step === 3 && (
          <form onSubmit={finish}>
            <h3>Welcome! Tell us your name</h3>
            <input placeholder="Full name" aria-label="Full name" style={{ margin: '10px 0' }} value={name} onChange={e => setName(e.target.value)} />
            <input placeholder="Email (optional)" aria-label="Email" value={email} onChange={e => setEmail(e.target.value)} />
            <button className="btn block" style={{ marginTop: 14 }}>Create account</button>
          </form>
        )}
      </div>
    </div>
  )
}
