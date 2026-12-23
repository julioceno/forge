import { createRoot } from 'react-dom/client'
import logo from '../assets/brand/forge-logo-vertical.svg'
import '../styles/index.css'

const root = document.getElementById('root')

if (root) {
  createRoot(root).render(
    <main className="splash">
      <img className="splash__logo" src={logo} alt="Forge" width={115} height={114} fetchPriority="high" />
    </main>,
  )
}
