import { useEffect, useState } from 'react'
import { requestCode, verifyCode } from '../lib/account.js'
import { toast } from '../lib/toast.js'
import { useForm } from '../lib/form.js'
import Field from './Field.jsx'

/* Sign in with a 6-digit code sent by email. Used on the login page and inside checkout.
   onDone({ user, needsName }) runs once the code is right. */
export default function EmailCodeForm({ onDone }) {
  const mail = useForm({ email: '' })
  const otp = useForm({ code: '' })
  const [failed, setFailed] = useState('')
  const [sentTo, setSentTo] = useState('')
  const [devCode, setDevCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [wait, setWait] = useState(0)

  useEffect(() => {
    if (!wait) return
    const timer = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])

  const send = async e => {
    e?.preventDefault()
    const data = mail.check()
    if (!data) return
    const clean = data.email.toLowerCase()
    setBusy(true); setFailed('')
    try {
      const result = await requestCode(clean)
      setSentTo(clean)
      otp.reset({ code: '' })
      setDevCode(result.devCode || '')
      setWait(30)
      toast('Code sent. Please check your email.')
    } catch (err) {
      setFailed(err.message)
    } finally {
      setBusy(false)
    }
  }

  const verify = async e => {
    e.preventDefault()
    const data = otp.check()
    if (!data) return
    setBusy(true); setFailed('')
    try {
      onDone(await verifyCode(sentTo, data.code))
    } catch (err) {
      setFailed(err.message)
      setBusy(false)
    }
  }

  const problem = failed && <p className="failed" role="alert">{failed}</p>

  if (!sentTo) {
    return (
      <form ref={mail.form} onSubmit={send} noValidate>
        <Field label="Email address" type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" {...mail.bind('email')} id="em-login" name="email" />
        {problem}
        <button className="btn block" disabled={busy}>{busy ? 'Sending…' : 'Send login code'}</button>
      </form>
    )
  }

  return (
    <form ref={otp.form} onSubmit={verify} noValidate>
      <p className="sent">
        We sent a 6-digit code to <b>{sentTo}</b>. <button type="button" className="lnk" onClick={() => { setSentTo(''); setFailed('') }}>Change</button>
      </p>
      <Field label="Login code" className="otp" autoFocus autoComplete="one-time-code" maxLength="6" inputMode="numeric" placeholder="······" {...otp.bind('code', v => v.replace(/\D/g, ''))} />
      {problem}
      <button className="btn block" disabled={busy}>{busy ? 'Checking…' : 'Verify and continue'}</button>
      <p className="resend">
        Did not get it? Check spam, or {wait ? `resend in ${wait}s` : <button type="button" className="lnk" onClick={send}>send a new code</button>}.
      </p>
      {devCode && <p className="demo">Testing on this computer: emails are not sent, so here is the code: <b>{devCode}</b></p>}
    </form>
  )
}
