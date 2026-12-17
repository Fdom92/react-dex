import { act, render } from '@testing-library/react'
import { vi } from 'vitest'
import { PokedexProvider } from '../context/PokedexProvider'
import { usePokedex } from '../hooks/usePokedex'

export function renderWithPokedex(ui) {
  return render(ui, { wrapper: PokedexProvider })
}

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

function jsonResponse(data, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(data),
  })
}

export function httpError(status) {
  return { __httpError: status }
}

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
