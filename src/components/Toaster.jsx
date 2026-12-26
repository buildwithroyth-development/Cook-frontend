import { useEffect, useRef, useState } from 'react'
import { onToast } from '../lib/toast.js'

export default function Toaster() {
  const [message, setMessage] = useState('')
  const [show, setShow] = useState(false)
  const [tone, setTone] = useState('')
  const timer = useRef()
  useEffect(() => onToast((m, t) => {
    setMessage(m)
    setTone(t || '')
    setShow(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setShow(false), 2200)
  }), [])
  return <div className={'toast' + (show ? ' show' : '') + (tone ? ' ' + tone : '')} role="status">{message}</div>
}
