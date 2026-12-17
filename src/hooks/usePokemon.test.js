import { describe, expect, it } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { charizardResponse, urls } from '../test/fixtures'
import { httpError, mockFetch, mockFetchManual } from '../test/helpers'
import { usePokemon } from './usePokemon'

// usePokemon se apoya en useFetch. Aquí no se vuelve a probar la carga, los
// errores ni la cancelación (eso está en useFetch.test.js): solo lo que este
// hook añade, que es elegir la url y dar forma a la respuesta.

describe('usePokemon', () => {
  it('sin id no pide nada y no hay pokémon', () => {
    const fetchMock = mockFetch({})

    const { result } = renderHook(() => usePokemon(null))

    expect(fetchMock).not.toHaveBeenCalled()
    expect(result.current).toEqual({ pokemon: null, loading: false, error: null })
  })

  it('pide el pokémon por su id', () => {
    const calls = mockFetchManual()

    renderHook(() => usePokemon(6))

    expect(calls[0].url).toBe(urls.pokemon(6))
  })

  it('mientras carga no hay pokémon', () => {
    mockFetchManual()

    const { result } = renderHook(() => usePokemon(6))

    expect(result.current).toEqual({ pokemon: null, loading: true, error: null })
  })

  // El componente recibe datos limpios y no necesita conocer la API.
  it('transforma la respuesta de la API a un objeto cómodo', async () => {
    mockFetch({ [urls.pokemon(6)]: charizardResponse })

    const { result } = renderHook(() => usePokemon(6))

    await waitFor(() => expect(result.current.pokemon).not.toBeNull())
    expect(result.current.pokemon).toEqual({
      id: 6,
      name: 'charizard',
      height: 17,
      weight: 905,
      types: ['fire', 'flying'],
      stats: [
        { name: 'hp', value: 78 },
        { name: 'attack', value: 84 },
        { name: 'defense', value: 78 },
        { name: 'special-attack', value: 109 },
        { name: 'special-defense', value: 85 },
        { name: 'speed', value: 100 },
      ],
      speciesUrl: urls.species(6),
    })
  })

  // El bug de "Objects are not valid as a React child": los tipos llegaban
  // como objetos { type: { name } } y se pintaban tal cual.
  it('los tipos son textos, no los objetos de la API', async () => {
    mockFetch({ [urls.pokemon(6)]: charizardResponse })

    const { result } = renderHook(() => usePokemon(6))

    await waitFor(() => expect(result.current.pokemon).not.toBeNull())
    expect(result.current.pokemon.types.every(type => typeof type === 'string')).toBe(true)
  })

  it('devuelve el error si la petición falla', async () => {
    mockFetch({ [urls.pokemon(6)]: httpError(404) })

    const { result } = renderHook(() => usePokemon(6))

    await waitFor(() => expect(result.current.error).not.toBeNull())
    expect(result.current.error.message).toBe('Error 404')
    expect(result.current.pokemon).toBeNull()
  })

  it('carga otro pokémon cuando cambia el id', async () => {
    const calls = mockFetchManual()
    const { rerender } = renderHook((props) => usePokemon(props.id), { initialProps: { id: 6 } })

    rerender({ id: 4 })

    expect(calls.map(call => call.url)).toEqual([urls.pokemon(6), urls.pokemon(4)])
  })
})
