/* The two things shoppers should know around an order, shown where they order. */
export default function GoodToKnow() {
  return (
    <aside className="gtk" aria-label="Good to know">
      <b>Good to know</b>
      <ul>
        <li>Refunds for cancelled orders are processed within 5–7 working days.</li>
        <li>Please keep thokku varieties in the refrigerator once you receive them.</li>
      </ul>
    </aside>
  )
}
