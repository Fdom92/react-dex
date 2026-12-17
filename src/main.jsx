import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { PokedexProvider } from './context/PokedexProvider'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PokedexProvider>
      <App />
    </PokedexProvider>
  </StrictMode>,
)
