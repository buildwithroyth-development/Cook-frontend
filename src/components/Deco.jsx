import { IMG } from '../lib/images.js'

/* Quiet decoration behind a section: waves and round patches of colour, and whole spices cut from
   the banner's spoon photo. It never moves, and it is only for the eyes. */
const Wave = ({ at }) => (
  <svg className={'dc-wave ' + at} viewBox="0 0 1440 120" preserveAspectRatio="none">
    <path className="a" d="M0 62C180 10 330 20 520 58s330 58 520 28 290-58 400-30V120H0Z" />
    <path className="b" d="M0 92C200 50 360 62 560 90s360 34 540 6 250-36 340-16v40H0Z" />
  </svg>
)
const Blob = ({ at }) => (
  <svg className={'dc-blob ' + at} viewBox="0 0 200 200"><path d="M44 30C70 6 118 4 150 26s52 66 40 102-48 66-92 66S14 172 6 132 18 54 44 30Z" /></svg>
)
const Seeds = ({ n, at }) => <img className={'dc-seed ' + at} src={IMG(`local/seeds${n}.webp`)} alt="" loading="lazy" />

const SETS = {
  shop: <><Wave at="foot" /><Blob at="p1" /><Blob at="p2" /><Blob at="p3" /><Seeds n={3} at="p4" /><Seeds n={1} at="p5" /><Seeds n={4} at="p6" /><Seeds n={2} at="p7" /></>,
  offers: <><Wave at="foot" /><Blob at="p1" /><Blob at="p2" /><Blob at="s1" /><Seeds n={3} at="p4" /><Seeds n={1} at="p5" /><Seeds n={4} at="q1" /></>,
  story: <><Wave at="foot" /><Blob at="p1" /><Blob at="p2" /><Blob at="p3" /><Seeds n={3} at="p4" /><Seeds n={1} at="p5" /><Seeds n={2} at="p7" /></>,
  contact: <><Blob at="o2" /><Seeds n={4} at="q1" /><Seeds n={2} at="o4" /></>,
  hero: <><Blob at="h1" /><Seeds n={2} at="h2" /><Seeds n={3} at="h3" /></>,
  shelves: <><Blob at="c1" /><Blob at="c2" /><Seeds n={1} at="c3" /><Seeds n={3} at="c4" /><Seeds n={4} at="c5" /></>,
  favourites: <><Wave at="head" /><Blob at="s1" /><Seeds n={1} at="s2" /><Seeds n={2} at="s3" /></>,
  order: <><Blob at="o1" /><Blob at="o2" /><Seeds n={4} at="o3" /><Seeds n={1} at="o4" /></>,
  faq: <><Wave at="foot" /><Blob at="f1" /><Seeds n={2} at="f2" /><Seeds n={3} at="f3" /></>,
}

export default function Deco({ set }) {
  return <div className="dc" aria-hidden="true">{SETS[set]}</div>
}
