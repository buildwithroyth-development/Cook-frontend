import { useCallback, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import Toaster from './Toaster.jsx'
import AddedToCart from './AddedToCart.jsx'
import QuickView from './QuickView.jsx'
import { QuickViewContext } from './quickViewContext.js'
import { prod } from '../lib/shop.js'

export default function Layout() {
  const [quick, setQuick] = useState(null)
  const close = useCallback(() => setQuick(null), [])
  const { pathname } = useLocation() // a new page fades in
  const shown = quick && prod(quick.id) // the latest copy; gone if the admin hid it
  return (
    <QuickViewContext.Provider value={setQuick}>
      <Header />
      <main key={pathname} className="page"><Outlet /></main>
      <Footer />
      {shown && <QuickView key={shown.id} product={shown} onClose={close} />}
      <AddedToCart />
      <Toaster />
    </QuickViewContext.Provider>
  )
}
