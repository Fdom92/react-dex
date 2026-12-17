import { describe, expect, it } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import { PAGE_SIZE } from '../constants'
import { FIRST_PAGE_NAMES, makeListResponse, urls } from '../test/fixtures'
import { httpError, mockFetch, mockFetchManual } from '../test/helpers'
import { useInfinitePokemonList } from './useInfinitePokemonList'

// Este hook hace su propio fetch y ACUMULA las páginas.
// loadMore cambia estado (la página), así que se llama dentro de act().

describe('useInfinitePokemonList', () => {
  describe('primera página', () => {
    it('empieza cargando, sin pokémon y suponiendo que hay más', () => {
      mockFetchManual()

      const { result } = renderHook(() => useInfinitePokemonList())

      expect(result.current.pokemons).toEqual([])
      expect(result.current.loading).toBe(true)
      expect(result.current.hasMore).toBe(true)
      expect(result.current.total).toBeNull()
      expect(result.current.error).toBeNull()
    })

    it('pide la página 0 al montarse', () => {
      const calls = mockFetchManual()

      renderHook(() => useInfinitePokemonList())

      expect(calls).toHaveLength(1)
      expect(calls[0].url).toBe(urls.list(0))
    })

    it('convierte la respuesta en [{ id, name }]', async () => {
      mockFetch({ [urls.list(0)]: makeListResponse(0) })

      const { result } = renderHook(() => useInfinitePokemonList())

      await waitFor(() => expect(result.current.loading).toBe(false))
      expect(result.current.pokemons).toHaveLength(PAGE_SIZE)
      expect(result.current.pokemons[0]).toEqual({ id: 1, name: 'bulbasaur' })
      expect(result.current.pokemons.map(p => p.name)).toEqual(FIRST_PAGE_NAMES)
    })

    // total es cuántos hay en la API (data.count), no cuántos llevo cargados.
    it('guarda el total que dice la API', async () => {
      mockFetch({ [urls.list(0)]: makeListResponse(0, 1351) })

      const { result } = renderHook(() => useInfinitePokemonList())

      await waitFor(() => expect(result.current.total).toBe(1351))
      expect(result.current.hasMore).toBe(true)
    })
  })

  describe('cargar más', () => {
    it('loadMore pide la página siguiente', async () => {
      const fetchMock = mockFetch({
        [urls.list(0)]: makeListResponse(0),
        [urls.list(1)]: makeListResponse(1),
      })
      const { result } = renderHook(() => useInfinitePokemonList())
      await waitFor(() => expect(result.current.loading).toBe(false))

      act(() => result.current.loadMore())

      await waitFor(() => expect(result.current.loading).toBe(false))
      expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([urls.list(0), urls.list(1)])
    })

    // El comportamiento que distingue a este hook del paginado.
    it('añade la página nueva a las anteriores en vez de sustituirlas', async () => {
      mockFetch({
        [urls.list(0)]: makeListResponse(0),
        [urls.list(1)]: makeListResponse(1),
      })
      const { result } = renderHook(() => useInfinitePokemonList())
      await waitFor(() => expect(result.current.pokemons).toHaveLength(PAGE_SIZE))

      act(() => result.current.loadMore())

      await waitFor(() => expect(result.current.pokemons).toHaveLength(PAGE_SIZE * 2))
      expect(result.current.pokemons[0].name).toBe('bulbasaur')
      expect(result.current.pokemons[PAGE_SIZE]).toEqual({ id: 21, name: 'pokemon-21' })
    })

    it('vuelve a estar cargando mientras llega la página siguiente', async () => {
      const calls = mockFetchManual()
      const { result } = renderHook(() => useInfinitePokemonList())
      calls[0].resolve(makeListResponse(0))
      await waitFor(() => expect(result.current.loading).toBe(false))

      act(() => result.current.loadMore())

      expect(result.current.loading).toBe(true)
      // y no vacía la lista mientras tanto: así el scroll no salta
      expect(result.current.pokemons).toHaveLength(PAGE_SIZE)
    })

    it('no repite ids al acumular', async () => {
      mockFetch({
        [urls.list(0)]: makeListResponse(0),
        [urls.list(1)]: makeListResponse(1),
      })
      const { result } = renderHook(() => useInfinitePokemonList())
      await waitFor(() => expect(result.current.loading).toBe(false))
      act(() => result.current.loadMore())
      await waitFor(() => expect(result.current.pokemons).toHaveLength(PAGE_SIZE * 2))

      const ids = result.current.pokemons.map(p => p.id)

      expect(new Set(ids).size).toBe(ids.length)
    })
  })

  describe('final de la lista', () => {
    it('hasMore pasa a false cuando ya está todo cargado', async () => {
      // la API dice que solo hay 20: con la primera página ya está todo
      mockFetch({ [urls.list(0)]: makeListResponse(0, PAGE_SIZE) })

      const { result } = renderHook(() => useInfinitePokemonList())

      await waitFor(() => expect(result.current.hasMore).toBe(false))
      expect(result.current.loading).toBe(false)
    })
  })

  describe('errores', () => {
    it('guarda el error y deja de cargar', async () => {
      mockFetch({ [urls.list(0)]: httpError(500) })

      const { result } = renderHook(() => useInfinitePokemonList())

      await waitFor(() => expect(result.current.error).not.toBeNull())
      expect(result.current.error.message).toBe('Error 500')
      expect(result.current.loading).toBe(false)
      expect(result.current.pokemons).toEqual([])
    })

    it('un fallo en la segunda página no borra la primera', async () => {
      mockFetch({
        [urls.list(0)]: makeListResponse(0),
        [urls.list(1)]: httpError(500),
      })
      const { result } = renderHook(() => useInfinitePokemonList())
      await waitFor(() => expect(result.current.loading).toBe(false))

      act(() => result.current.loadMore())

      await waitFor(() => expect(result.current.error).not.toBeNull())
      expect(result.current.pokemons).toHaveLength(PAGE_SIZE)
    })
  })

  describe('cancelación', () => {
    it('cancela la petición pendiente al desmontar', () => {
      const calls = mockFetchManual()
      const { unmount } = renderHook(() => useInfinitePokemonList())

      unmount()

      expect(calls[0].signal.aborted).toBe(true)
    })

    it('una petición cancelada no se convierte en error', async () => {
      const calls = mockFetchManual()
      const { result } = renderHook(() => useInfinitePokemonList())

      // pedir la siguiente antes de que llegue la primera cancela la primera
      act(() => result.current.loadMore())
      await new Promise(resolve => setTimeout(resolve, 20))

      expect(calls[0].signal.aborted).toBe(true)
      expect(result.current.error).toBeNull()
    })
  })
})
