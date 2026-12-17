import { StrictMode } from 'react'
import { describe, expect, it } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { mockFetch, mockFetchManual, httpError } from '../test/helpers'
import { useFetch } from './useFetch'

// HOOK CON PETICIONES
// Nunca se pide nada a internet: fetch se sustituye por uno falso.
//   mockFetch({ url: datos })  -> responde al momento
//   mockFetchManual()          -> deja las peticiones pendientes; el test
//                                 decide cuándo y en qué orden responden
// waitFor(() => expect(...))   -> reintenta la comprobación hasta que pasa.
//                                 Hace falta porque la respuesta llega "más
//                                 tarde", aunque sea un instante después.

const URL_A = 'https://api.test/a'
const URL_B = 'https://api.test/b'

function renderFetch(url) {
  return renderHook((props) => useFetch(props.url), { initialProps: { url } })
}

describe('useFetch', () => {
  describe('sin url', () => {
    it('no pide nada y no está cargando', () => {
      const fetchMock = mockFetch({})

      const { result } = renderFetch(null)

      expect(fetchMock).not.toHaveBeenCalled()
      expect(result.current).toEqual({ data: null, error: null, loading: false })
    })
  })

  describe('petición correcta', () => {
    it('está cargando mientras no llega la respuesta', () => {
      mockFetchManual()

      const { result } = renderFetch(URL_A)

      expect(result.current).toEqual({ data: null, error: null, loading: true })
    })

    it('pide la url que recibe', () => {
      const calls = mockFetchManual()

      renderFetch(URL_A)

      expect(calls).toHaveLength(1)
      expect(calls[0].url).toBe(URL_A)
    })

    it('devuelve los datos y deja de cargar', async () => {
      mockFetch({ [URL_A]: { name: 'pikachu' } })

      const { result } = renderFetch(URL_A)

      await waitFor(() => expect(result.current.loading).toBe(false))
      expect(result.current.data).toEqual({ name: 'pikachu' })
      expect(result.current.error).toBeNull()
    })

    it('no repite la petición si se repinta con la misma url', async () => {
      const fetchMock = mockFetch({ [URL_A]: { ok: true } })
      const { result, rerender } = renderFetch(URL_A)
      await waitFor(() => expect(result.current.loading).toBe(false))

      rerender({ url: URL_A })

      expect(fetchMock).toHaveBeenCalledTimes(1)
    })
  })

  describe('errores', () => {
    // fetch NO falla con un 404: hay que mirar res.ok.
    it('convierte una respuesta 404 en error', async () => {
      mockFetch({ [URL_A]: httpError(404) })

      const { result } = renderFetch(URL_A)

      await waitFor(() => expect(result.current.error).not.toBeNull())
      expect(result.current.error.message).toBe('Error 404')
      expect(result.current.data).toBeNull()
      expect(result.current.loading).toBe(false)
    })

    it('devuelve el error cuando falla la red', async () => {
      mockFetch({ [URL_A]: new Error('sin conexión') })

      const { result } = renderFetch(URL_A)

      await waitFor(() => expect(result.current.error).not.toBeNull())
      expect(result.current.error.message).toBe('sin conexión')
      expect(result.current.loading).toBe(false)
    })
  })

  describe('cambio de url', () => {
    it('vuelve a pedir cuando cambia la url', async () => {
      mockFetch({ [URL_A]: { id: 'a' }, [URL_B]: { id: 'b' } })
      const { result, rerender } = renderFetch(URL_A)
      await waitFor(() => expect(result.current.data).toEqual({ id: 'a' }))

      rerender({ url: URL_B })

      await waitFor(() => expect(result.current.data).toEqual({ id: 'b' }))
    })

    // Mientras llega la nueva no se enseñan los datos de la anterior.
    it('al cambiar de url oculta los datos viejos y vuelve a cargar', async () => {
      const calls = mockFetchManual()
      const { result, rerender } = renderFetch(URL_A)
      calls[0].resolve({ id: 'a' })
      await waitFor(() => expect(result.current.data).toEqual({ id: 'a' }))

      rerender({ url: URL_B })

      expect(result.current).toEqual({ data: null, error: null, loading: true })
    })

    // El bug del filtro por tipo: al volver a "Todos los tipos" seguían
    // saliendo los datos del último tipo.
    it('al volver a url null no deja los datos anteriores', async () => {
      mockFetch({ [URL_A]: { id: 'a' } })
      const { result, rerender } = renderFetch(URL_A)
      await waitFor(() => expect(result.current.data).toEqual({ id: 'a' }))

      rerender({ url: null })

      expect(result.current).toEqual({ data: null, error: null, loading: false })
    })

    it('un error de la url anterior no se arrastra a la nueva', async () => {
      mockFetch({ [URL_A]: httpError(500), [URL_B]: { id: 'b' } })
      const { result, rerender } = renderFetch(URL_A)
      await waitFor(() => expect(result.current.error).not.toBeNull())

      rerender({ url: URL_B })

      expect(result.current.error).toBeNull()
      await waitFor(() => expect(result.current.data).toEqual({ id: 'b' }))
    })
  })

  describe('cancelación', () => {
    it('cancela la petición anterior al cambiar de url', () => {
      const calls = mockFetchManual()
      const { rerender } = renderFetch(URL_A)

      rerender({ url: URL_B })

      expect(calls[0].signal.aborted).toBe(true)
      expect(calls[1].signal.aborted).toBe(false)
    })

    it('cancela la petición al desmontar', () => {
      const calls = mockFetchManual()
      const { unmount } = renderFetch(URL_A)

      unmount()

      expect(calls[0].signal.aborted).toBe(true)
    })

    // Una petición cancelada a propósito no es un fallo.
    it('una petición cancelada no se convierte en error', async () => {
      const calls = mockFetchManual()
      const { result, rerender } = renderFetch(URL_A)

      rerender({ url: URL_B })
      calls[1].resolve({ id: 'b' })

      await waitFor(() => expect(result.current.data).toEqual({ id: 'b' }))
      expect(result.current.error).toBeNull()
    })

    // En desarrollo, StrictMode monta -> desmonta -> monta: la primera
    // petición se cancela y la segunda pide LA MISMA url. Si el AbortError de
    // la primera se guardara, saldría como error de la url actual (el texto
    // rojo que parpadeaba al cargar). El test anterior no lo detecta porque
    // ahí la url cancelada ya no es la actual.
    it('con StrictMode, la cancelación del primer montaje no sale como error', async () => {
      const calls = mockFetchManual()

      const { result } = renderHook(() => useFetch(URL_A), { wrapper: StrictMode })
      // margen para que el rechazo de la petición cancelada llegue al catch
      await new Promise(resolve => setTimeout(resolve, 20))

      expect(calls).toHaveLength(2)
      expect(calls[0].signal.aborted).toBe(true)
      expect(result.current).toEqual({ data: null, error: null, loading: true })
    })

    // La race condition: click rápido en A y luego en B. Gana siempre la
    // última url pedida, llegue cuando llegue la respuesta de la primera.
    it('se queda con la última url aunque la primera responda después', async () => {
      const calls = mockFetchManual()
      const { result, rerender } = renderFetch(URL_A)
      rerender({ url: URL_B })

      calls[1].resolve({ id: 'b' })
      await waitFor(() => expect(result.current.data).toEqual({ id: 'b' }))
      calls[0].resolve({ id: 'a' })
      // margen para que, si la respuesta vieja fuera a colarse, lo haga
      await new Promise(resolve => setTimeout(resolve, 20))

      expect(result.current).toEqual({ data: { id: 'b' }, error: null, loading: false })
    })
  })
})
