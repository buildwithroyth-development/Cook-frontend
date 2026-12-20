import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { IMG } from './lib/images.js'
import { seedOrders } from './lib/shop.js'
import './styles/global.css'
import './styles/home.css'
import './styles/motion.css'
import './styles/theme.css'
import './styles/header.css'
import './styles/card.css'
import './styles/footer.css'
import './styles/about.css'
import './styles/offers.css'
import './styles/cartlogin.css'

seedOrders()
for (const k of ['spice', 'grind', 'pour']) document.documentElement.style.setProperty('--img-' + k, `url("${IMG(`local/${k}.jpg`)}")`)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
