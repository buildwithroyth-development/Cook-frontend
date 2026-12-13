import { useCallback, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import Toaster from './Toaster.jsx'
import QuickView from './QuickView.jsx'
import { QuickViewContext } from './quickViewContext.js'

export default function Layout() {
  const [quick, setQuick] = useState(null)
  const close = useCallback(() => setQuick(null), [])
  return (
    <QuickViewContext.Provider value={setQuick}>
      <Header />
      <main><Outlet /></main>
      <Footer />
      {quick && <QuickView key={quick.id} product={quick} onClose={close} />}
      <Toaster />
    </QuickViewContext.Provider>
  )
}
