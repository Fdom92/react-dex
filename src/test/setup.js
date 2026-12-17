import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
// Añade a expect() comprobaciones sobre el DOM: toBeInTheDocument(),
// toHaveValue(), toBeChecked(), toHaveAttribute()...
import '@testing-library/jest-dom/vitest'

// Después de cada test se deja todo como estaba, para que un test no vea
// restos del anterior:
afterEach(() => {
  // desmonta lo que se haya pintado
  cleanup()
  // quita los globales simulados (fetch, IntersectionObserver)
  vi.unstubAllGlobals()
  // restaura los espías (console.error...)
  vi.restoreAllMocks()
  // vuelve al reloj real si el test usó temporizadores falsos
  vi.useRealTimers()
  // vacía el localStorage simulado
  localStorage.clear()
})
