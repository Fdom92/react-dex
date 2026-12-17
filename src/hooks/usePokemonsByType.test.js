import { describe, expect, it } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { fireTypeResponse, urls } from '../test/fixtures'
import { httpError, mockFetch, mockFetchManual } from '../test/helpers'
import { usePokemonsByType } from './usePokemonsByType'

describe('usePokemonsByType', () => {
  // names: null significa "sin filtro", distinto de [] ("ningún pokémon").
  it('sin tipo no pide nada y names es null', () => {
    const fetchMock = mockFetch({})

    const { result } = renderHook(() => usePokemonsByType(''))

    expect(fetchMock).not.toHaveBeenCalled()
    expect(result.current).toEqual({ names: null, loading: false, error: null })
  })

  it('pide el tipo elegido', () => {
    const calls = mockFetchManual()

    renderHook(() => usePokemonsByType('fire'))

    expect(calls[0].url).toBe(urls.type('fire'))
  })

  it('mientras carga, names sigue siendo null', () => {
    mockFetchManual()

    const { result } = renderHook(() => usePokemonsByType('fire'))

    expect(result.current).toEqual({ names: null, loading: true, error: null })
  })

  it('devuelve solo los nombres de los pokémon de ese tipo', async () => {
    mockFetch({ [urls.type('fire')]: fireTypeResponse })

    const { result } = renderHook(() => usePokemonsByType('fire'))

    await waitFor(() => expect(result.current.names).not.toBeNull())
    expect(result.current.names).toEqual(['charmander', 'charmeleon', 'charizard'])
  })

  it('un tipo sin pokémon devuelve una lista vacía, no null', async () => {
    mockFetch({ [urls.type('unknown')]: { pokemon: [] } })

    const { result } = renderHook(() => usePokemonsByType('unknown'))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.names).toEqual([])
  })

  it('al quitar el tipo vuelve a "sin filtro"', async () => {
    mockFetch({ [urls.type('fire')]: fireTypeResponse })
    const { result, rerender } = renderHook((props) => usePokemonsByType(props.type), {
      initialProps: { type: 'fire' },
    })
    await waitFor(() => expect(result.current.names).not.toBeNull())

    rerender({ type: '' })

    expect(result.current.names).toBeNull()
  })

  it('devuelve el error si la petición falla', async () => {
    mockFetch({ [urls.type('fire')]: httpError(500) })

    const { result } = renderHook(() => usePokemonsByType('fire'))

    await waitFor(() => expect(result.current.error).not.toBeNull())
    expect(result.current.names).toBeNull()
  })
})
