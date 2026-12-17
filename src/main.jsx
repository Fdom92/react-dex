import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { PokedexProvider } from './context/PokedexProvider'
// index.css antes que App: así los estilos base se cargan antes que App.css.
import './index.css'
import App from './App'

// CONCEPTO · StrictMode
// Solo actúa en desarrollo. Ejecuta cada render dos veces y cada efecto como
// montar -> cleanup -> montar. Sirve para destapar efectos sin cleanup:
// si algo se duplica o se rompe aquí, es que al efecto le falta limpiar.
// Por eso en Network salen dos peticiones al arrancar (una cancelada) y los
// console.log aparecen por duplicado. En producción no pasa.
//
// PokedexProvider envuelve a App: todo lo que hay dentro puede leer el
// contexto con usePokedex().
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PokedexProvider>
      <App />
    </PokedexProvider>
  </StrictMode>,
)
