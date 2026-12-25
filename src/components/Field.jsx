/* A labelled field with its error written underneath. */
export default function Field({ label, hint, error, prefix, options, wide, ...input }) {
  const describe = error ? input.id + '-err' : undefined
  const props = { ...input, 'aria-invalid': !!error, 'aria-describedby': describe }
  return (
    <div className={'fld' + (wide ? ' full' : '') + (error ? ' bad' : '')}>
      <label htmlFor={input.id}>{label}{hint && <small>{hint}</small>}</label>
      <div className="ctl">
        {prefix && <span>{prefix}</span>}
        {options ? <select {...props}>{options.map(o => <option key={o}>{o}</option>)}</select> : <input {...props} />}
      </div>
      {error && <p className="msg" id={describe}>{error}</p>}
    </div>
  )
}
