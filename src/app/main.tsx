import { createRoot } from 'react-dom/client'
import { AppRouter } from './app-router'
import '../styles/index.css'

const root = document.getElementById('root')

if (root) {
  createRoot(root).render(<AppRouter />)
}
