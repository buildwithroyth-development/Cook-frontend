import { useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import EmailCodeForm from '../components/EmailCodeForm.jsx'
import Field from '../components/Field.jsx'
import { mobile, useForm } from '../lib/form.js'
import Icon from '../components/Icon.jsx'
import { LOGO } from '../data/catalog.js'
import { IMG } from '../lib/images.js'
import { saveProfile } from '../lib/account.js'
import { get } from '../lib/store.js'
import { toast } from '../lib/toast.js'
import useTitle from '../lib/useTitle.js'

const PERKS = ['Save your delivery address', 'Simple payment at checkout', 'Faster checkout next time']

export default function Login() {
  useTitle('Login')
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const requested = params.get('next') || ''
  const next = /^\/(?![/\\])/.test(requested) ? requested : '/profile' // in-app paths only
  // Only someone already signed in when the page opens is sent on; a new sign-in may still need a name.
  const [signedIn] = useState(() => Boolean(get('user', null)))
  const [askName, setAskName] = useState(false)
  const { form, bind, check } = useForm({ name: '', phone: '' })
  const [failed, setFailed] = useState('')
  const [busy, setBusy] = useState(false)

  if (signedIn) return <Navigate to={next} replace />

  const done = ({ needsName }) => {
    if (needsName) setAskName(true)
    else { toast('Welcome back!'); navigate(next, { replace: true }) }
  }
  const finish = async e => {
    e.preventDefault()
    const data = check()
    if (!data) return
    setFailed('')
    setBusy(true)
    try {
      await saveProfile(data)
      toast('Welcome to Cook with Sangeetha!')
      navigate(next, { replace: true })
    } catch (err) {
      setFailed(err.message)
      setBusy(false)
    }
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
          <div className="acc lg">
          {!askName ? (
            <>
              <h1>Login or sign up</h1>
              <p className="lead">Enter your email address. We will send you a one-time login code, so there is no password to remember.</p>
              <EmailCodeForm onDone={done} />
            </>
          ) : (
            <form ref={form} onSubmit={finish} noValidate>
              <h1>Welcome! Tell us your name</h1>
              <p className="lead">So we know who to deliver to.</p>
              <div className="fg">
                <Field wide label="Full name" autoFocus autoComplete="name" maxLength="80" {...bind('name')} />
                <Field wide label="Mobile number" hint="optional, for delivery updates" prefix="+91" type="tel" autoComplete="tel-national" inputMode="numeric" placeholder="10 digits" {...bind('phone', mobile)} />
              </div>
              {failed && <p className="failed" role="alert">{failed}</p>}
              <button className="btn block" disabled={busy}>{busy ? 'Saving…' : 'Continue'}</button>
            </form>
          )}
          </div>
        </div>
      </div>
    </div>
  )
}
