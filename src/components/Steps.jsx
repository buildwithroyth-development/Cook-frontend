/* Where the shopper is in an order: Cart, Details, Payment. */
const STEPS = ['Cart', 'Details', 'Payment']

export default function Steps({ current = 0 }) {
  return (
    <ol className="ordsteps" aria-label="Order steps">
      {STEPS.map((s, i) => (
        <li key={s} className={i === current ? 'on' : i < current ? 'done' : ''} aria-current={i === current ? 'step' : undefined}>
          <span>{i + 1}</span>{s}
        </li>
      ))}
    </ol>
  )
}
