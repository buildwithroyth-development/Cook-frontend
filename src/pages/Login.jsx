import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { LOGO } from '../data/catalog.js'
import { IMG } from '../lib/images.js'
import { get, set, EMPTY_OBJ } from '../lib/store.js'
import { toast } from '../lib/toast.js'
import useTitle from '../lib/useTitle.js'

const PERKS = ['Save your delivery address', 'Simple payment at checkout', 'Faster checkout next time']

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
      <div className="auth">
        <aside className="auth-side">
          <img src={IMG(LOGO)} alt="" />
          <span className="kicker">Welcome</span>
          <h2>Homemade masalas, from our kitchen to yours.</h2>
          <ul>{PERKS.map(p => <li key={p}><Icon name="check" size={18} />{p}</li>)}</ul>
        </aside>
        <div className="auth-form">
          <p className="auth-step">Step {step} of 3</p>
          {step === 1 && (
            <form onSubmit={send}>
              <h1>Login or sign up</h1>
              <p className="lead">Enter your mobile number. We will send a one-time password (OTP).</p>
              <label className="l" htmlFor="ph">Mobile number</label>
              <div className="phone"><span>+91</span><input id="ph" maxLength="10" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit mobile number" value={phone} onChange={e => setPhone(e.target.value.trim())} /></div>
              <button className="btn block">Send OTP</button>
              <p className="or"><span>or</span></p>
              <Link className="btn ghost block" to="/checkout">Continue as guest</Link>
              <p className="demo">Demo: any 10-digit number works. The OTP is <b>123456</b>.</p>
            </form>
          )}
          {step === 2 && (
            <form onSubmit={verify}>
              <h1>Enter OTP</h1>
              <p className="lead">We sent a 6-digit code to +91 {phone}. <button type="button" className="lnk" onClick={() => setStep(1)}>Change</button></p>
              <input className="otp" aria-label="OTP" maxLength="6" inputMode="numeric" autoComplete="one-time-code" placeholder="······" value={otp} onChange={e => setOtp(e.target.value)} />
              <button className="btn block">Verify and continue</button>
              <p className="demo">Demo OTP: <b>123456</b></p>
            </form>
          )}
          {step === 3 && (
            <form onSubmit={finish}>
              <h1>Welcome! Tell us your name</h1>
              <p className="lead">This is how we will address your orders.</p>
              <label className="l" htmlFor="nm">Full name</label>
              <input id="nm" autoComplete="name" placeholder="Full name" value={name} onChange={e => setName(e.target.value)} />
              <label className="l" htmlFor="em">Email (optional)</label>
              <input id="em" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
              <button className="btn block">Create account</button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
