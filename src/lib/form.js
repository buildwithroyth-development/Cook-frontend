/* The checks and state behind the account and checkout forms. */
import { useRef, useState } from 'react'

export const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry']

const tidy = v => v.trim().replace(/\s+/g, ' ')
const hasLetter = v => /\p{L}/u.test(v)
/* digits only; a pasted +91 or leading 0 is dropped */
export const mobile = v => v.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '').slice(0, 10)

/* The same limits the server applies (Cook-API validators/shop.js), so mistakes show beside the field. */
export const RULES = {
  email: v => !v ? 'Enter your email address' : !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v) ? 'Check the email address, for example name@gmail.com' : '',
  code: v => !v ? 'Enter the code from the email' : !/^\d{6}$/.test(v) ? 'The code has 6 digits' : '',
  name: v => !v ? 'Enter your name' : !hasLetter(v) ? 'A name needs letters' : '',
  phone: v => v && !/^[6-9]\d{9}$/.test(v) ? 'Enter 10 digits, starting with 6, 7, 8 or 9' : '',
  line: v => !v ? 'Enter the house number and street' : v.length < 5 ? 'Please give a little more detail' : '',
  city: v => !v ? 'Enter your city' : v.length < 2 || !hasLetter(v) ? 'Enter a city name' : '',
  state: v => !v ? 'Choose your state' : '',
  pin: v => !v ? 'Enter the pincode' : !/^[1-9]\d{5}$/.test(v) ? 'A pincode has 6 digits and does not start with 0' : '',
}

/* A small form: a field's error shows once it has been left, or once the button is pressed. */
export function useForm(initial, keys = Object.keys(initial)) {
  const [values, setValues] = useState(initial)
  const [seen, setSeen] = useState({})
  const form = useRef(null)
  const clean = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, tidy(v)]))
  const errorOf = k => RULES[k](clean[k])
  const bind = (k, filter) => ({
    id: k, name: k, value: values[k], error: seen[k] ? errorOf(k) : '',
    onChange: e => setValues({ ...values, [k]: filter ? filter(e.target.value) : e.target.value }),
    onBlur: () => { if (values[k]) setSeen(s => ({ ...s, [k]: true })) },
  })
  const check = (only = keys) => {
    setSeen(Object.fromEntries(only.map(k => [k, true])))
    const bad = only.find(errorOf)
    if (bad) form.current.elements[bad].focus()
    return bad ? null : clean
  }
  const reset = next => { setValues(next); setSeen({}) }
  return { form, bind, check, reset, clean }
}
