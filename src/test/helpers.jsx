import { act, render } from '@testing-library/react'
import { vi } from 'vitest'
import { PokedexProvider } from '../context/PokedexProvider'
import { usePokedex } from '../hooks/usePokedex'

// AYUDAS PARA LOS TESTS
// Piezas que se repiten en muchos archivos. Tres problemas que resuelven:
//   1. componentes y hooks que leen el contexto necesitan un proveedor
//   2. los tests no deben pedir nada a internet: se simula fetch
//   3. jsdom no trae IntersectionObserver: se simula

// --- 1. Contexto -----------------------------------------------------------

// Pinta un componente dentro de <PokedexProvider>, como en main.jsx.
// Sin esto, cualquier componente que llame a usePokedex() lanza su error.
export function renderWithPokedex(ui) {
  return render(ui, { wrapper: PokedexProvider })
}

// Componente espía: enseña qué hay en el contexto y deja cambiarlo desde el
// test, sin depender de otros componentes de la app.
//   <PokedexProbe selectId={6} />
// pinta el id seleccionado y un botón que selecciona el 6.
export function PokedexProbe({ selectId }) {
  const { shiny, selected, toggleShiny, selectPokemon } = usePokedex()

  return (
    <div>
      <output aria-label='seleccionado'>{String(selected)}</output>
      <output aria-label='shiny'>{String(shiny)}</output>
      <button onClick={toggleShiny}>probe: cambiar shiny</button>
      <button onClick={() => selectPokemon(selectId)}>probe: seleccionar</button>
    </div>
  )
}

// --- 2. fetch --------------------------------------------------------------

// Lo que devuelve fetch cuando va bien: un objeto con ok, status y json().
function jsonResponse(data, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(data),
  })
}

// Para una ruta que debe responder con un error del servidor:
//   mockFetch({ [url]: httpError(404) })
export function httpError(status) {
  return { __httpError: status }
}

// Simula fetch con un mapa { urlExacta: respuesta }. Responde al momento.
//   - un objeto          -> respuesta 200 con ese JSON
//   - httpError(404)     -> respuesta con ese código
//   - new Error('...')   -> fallo de red (la promesa se rechaza)
// Una url que no esté en el mapa falla con un mensaje que la nombra: así se
// ve enseguida qué petición faltaba por simular.
// Devuelve la función falsa, para comprobar con qué urls se la llamó.
export function mockFetch(routes) {
  const fetchMock = vi.fn((url) => {
    if (!(url in routes)) return Promise.reject(new Error(`fetch sin simular: ${url}`))

    const value = routes[url]
    if (value instanceof Error) return Promise.reject(value)
    if (value?.__httpError) return jsonResponse(null, value.__httpError)
    return jsonResponse(value)
  })

  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

// Simula fetch SIN responder: cada petición se queda pendiente hasta que el
// test decide. Sirve para probar el estado de carga, el orden de llegada y
// la cancelación. Devuelve la lista de peticiones hechas; cada una tiene:
//   url, signal, resolve(datos), resolveStatus(codigo), reject(error)
// Igual que el fetch real, si se aborta la señal la promesa se rechaza con
// un AbortError.
export function mockFetchManual() {
  const calls = []

  vi.stubGlobal('fetch', vi.fn((url, { signal } = {}) => {
    return new Promise((resolve, reject) => {
      signal?.addEventListener('abort', () => {
        reject(new DOMException('The operation was aborted.', 'AbortError'))
      })

      calls.push({
        url,
        signal,
        resolve: (data) => resolve({ ok: true, status: 200, json: () => Promise.resolve(data) }),
        resolveStatus: (status) => resolve({ ok: false, status, json: () => Promise.resolve(null) }),
        reject,
      })
    })
  }))

  return calls
}

// --- 3. IntersectionObserver ----------------------------------------------

// Sustituye IntersectionObserver por uno falso que el test controla.
//   const io = mockIntersectionObserver()
//   io.active        -> observadores creados y aún no desconectados
//   io.reachEnd()    -> simula que el centinela entra en pantalla
//   io.leaveEnd()    -> simula que sale
export function mockIntersectionObserver() {
  const observers = []

  class FakeIntersectionObserver {
    constructor(callback) {
      this.callback = callback
      this.elements = []
      this.disconnected = false
      observers.push(this)
    }

    observe(element) {
      this.elements.push(element)
    }

    unobserve() {}

    disconnect() {
      this.disconnected = true
    }
  }

  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)

  const notify = (isIntersecting) => {
    // act: avisa a React de que aquí puede cambiar estado, para que termine
    // de repintar antes de seguir con el test.
    act(() => {
      observers
        .filter(observer => !observer.disconnected)
        .forEach(observer => observer.callback([{ isIntersecting }]))
    })
  }

  return {
    observers,
    get active() {
      return observers.filter(observer => !observer.disconnected)
    },
    reachEnd: () => notify(true),
    leaveEnd: () => notify(false),
  }
}
