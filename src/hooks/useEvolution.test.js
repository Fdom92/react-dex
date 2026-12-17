import { describe, expect, it } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import {
  charizardResponse,
  charizardRoutes,
  charmanderChainResponse,
  charmanderResponse,
  urls,
} from '../test/fixtures'
import { httpError, mockFetch, mockFetchManual } from '../test/helpers'
import { flattenChain, useEvolution } from './useEvolution'

// DATOS DE PRUEBA
// Árboles con la forma que devuelve la API en /evolution-chain, recortados a
// los campos que lee flattenChain: species, evolution_details y evolves_to.
// Escritos a mano: el test no pide nada a la red, así es rápido y siempre
// da el mismo resultado.

// Cadena lineal, todo por nivel.
const charmanderChain = {
  species: { name: 'charmander', url: 'https://pokeapi.co/api/v2/pokemon-species/4/' },
  evolution_details: [],
  evolves_to: [
    {
      species: { name: 'charmeleon', url: 'https://pokeapi.co/api/v2/pokemon-species/5/' },
      evolution_details: [{ min_level: 16, item: null, trigger: { name: 'level-up' } }],
      evolves_to: [
        {
          species: { name: 'charizard', url: 'https://pokeapi.co/api/v2/pokemon-species/6/' },
          evolution_details: [{ min_level: 36, item: null, trigger: { name: 'level-up' } }],
          evolves_to: [],
        },
      ],
    },
  ],
}

const testChain = {
  species: { name: 'charmander', url: 'https://pokeapi.co/api/v2/pokemon-species/4/' },
  evolution_details: [],
  evolves_to: [
    {
      species: { name: 'charmeleon', url: 'https://pokeapi.co/api/v2/pokemon-species/5/' },
      evolution_details: [{ min_level: null, item: null, trigger: { name: 'level-up-15' } }],
      evolves_to: [
        {
          species: { name: 'charizard', url: 'https://pokeapi.co/api/v2/pokemon-species/6/' },
          evolution_details: [{ min_level: null, item: null, trigger: { name: 'level-up-35' } }],
          evolves_to: [],
        },
      ],
    },
  ],
}

// Sin nivel: pichu evoluciona por amistad (la API lo da como level-up sin
// min_level) y pikachu con una piedra.
const pichuChain = {
  species: { name: 'pichu', url: 'https://pokeapi.co/api/v2/pokemon-species/172/' },
  evolution_details: [],
  evolves_to: [
    {
      species: { name: 'pikachu', url: 'https://pokeapi.co/api/v2/pokemon-species/25/' },
      evolution_details: [{ min_level: null, item: null, trigger: { name: 'level-up' } }],
      evolves_to: [
        {
          species: { name: 'raichu', url: 'https://pokeapi.co/api/v2/pokemon-species/26/' },
          evolution_details: [{ min_level: null, item: { name: 'thunder-stone' }, trigger: { name: 'use-item' } }],
          evolves_to: [],
        },
      ],
    },
  ],
}

// Ramas: varias evoluciones en el mismo nivel del árbol (recortado a tres).
const eeveeChain = {
  species: { name: 'eevee', url: 'https://pokeapi.co/api/v2/pokemon-species/133/' },
  evolution_details: [],
  evolves_to: [
    {
      species: { name: 'vaporeon', url: 'https://pokeapi.co/api/v2/pokemon-species/134/' },
      evolution_details: [{ min_level: null, item: { name: 'water-stone' }, trigger: { name: 'use-item' } }],
      evolves_to: [],
    },
    {
      species: { name: 'jolteon', url: 'https://pokeapi.co/api/v2/pokemon-species/135/' },
      evolution_details: [{ min_level: null, item: { name: 'thunder-stone' }, trigger: { name: 'use-item' } }],
      evolves_to: [],
    },
    {
      species: { name: 'flareon', url: 'https://pokeapi.co/api/v2/pokemon-species/136/' },
      evolution_details: [{ min_level: null, item: { name: 'fire-stone' }, trigger: { name: 'use-item' } }],
      evolves_to: [],
    },
  ],
}

// Un pokémon que no evoluciona.
const taurosChain = {
  species: { name: 'tauros', url: 'https://pokeapi.co/api/v2/pokemon-species/128/' },
  evolution_details: [],
  evolves_to: [],
}

// Cada test comprueba UNA cosa. Para eso saco del resultado solo lo que
// interesa (.map a nombres, a etiquetas...) en vez de comparar siempre todo.
//
// toEqual compara el contenido de arrays y objetos. toBe exige que sea el
// mismo objeto en memoria, y flattenChain crea uno nuevo cada vez: con toBe
// fallaría siempre.

describe('flattenChain', () => {
  describe('forma del resultado', () => {
    it('convierte cada nodo en { id, name, label }', () => {
      expect(flattenChain(taurosChain)).toEqual([
        { id: 128, name: 'tauros', label: null },
      ])
    })

    it('saca el id del final de la url de la especie', () => {
      const ids = flattenChain(charmanderChain).map(ev => ev.id)

      expect(ids).toEqual([4, 5, 6])
    })
  })

  describe('recorrido del árbol', () => {
    it('devuelve un solo elemento si no hay evoluciones', () => {
      expect(flattenChain(taurosChain)).toHaveLength(1)
    })

    // El bug de mi primera versión: solo miraba un nivel y faltaba charizard.
    it('recorre todos los niveles, de la forma base a la última', () => {
      const names = flattenChain(charmanderChain).map(ev => ev.name)

      expect(names).toEqual(['charmander', 'charmeleon', 'charizard'])
    })

    it('incluye todas las ramas cuando un pokémon tiene varias evoluciones', () => {
      const names = flattenChain(eeveeChain).map(ev => ev.name)

      expect(names).toEqual(['eevee', 'vaporeon', 'jolteon', 'flareon'])
    })
  })

  describe('etiqueta de cada evolución', () => {
    it('la forma base no tiene etiqueta', () => {
      const [base] = flattenChain(charmanderChain)

      expect(base.label).toBeNull()
    })

    it('usa el nivel cuando evoluciona por nivel', () => {
      const labels = flattenChain(charmanderChain).map(ev => ev.label)

      expect(labels).toEqual([null, 'Nv. 16', 'Nv. 36'])
    })

    it('usa el objeto cuando evoluciona con un objeto', () => {
      const raichu = flattenChain(pichuChain).find(ev => ev.name === 'raichu')

      expect(raichu.label).toBe('thunder stone')
    })

    it('usa el trigger cuando no hay ni nivel ni objeto', () => {
      const pikachu = flattenChain(pichuChain).find(ev => ev.name === 'pikachu')

      expect(pikachu.label).toBe('level up')
    })

    it('quita todos los guiones de la etiqueta, no solo el primero', () => {
      const charmeleon = flattenChain(testChain).find(ev => ev.name === 'charmeleon')

      expect(charmeleon.label).toBe('level up 15')
    })
  })
})

// EL HOOK
// useEvolution recibe el pokémon ya transformado (el que devuelve usePokemon)
// y encadena dos peticiones: especie -> cadena de evoluciones.
// Para darle esa forma se reutiliza la respuesta de prueba, quedándose con
// los campos que el hook usa.
const charizard = { id: charizardResponse.id, name: 'charizard', speciesUrl: urls.species(6) }
const charmander = { id: charmanderResponse.id, name: 'charmander', speciesUrl: urls.species(4) }

describe('useEvolution', () => {
  it('sin pokémon no pide nada', () => {
    const fetchMock = mockFetch({})

    const { result } = renderHook(() => useEvolution(null))

    expect(fetchMock).not.toHaveBeenCalled()
    expect(result.current).toEqual({ evolutions: [], forms: [], loading: false, error: null })
  })

  describe('peticiones encadenadas', () => {
    it('primero pide la especie, con la url que trae el pokémon', () => {
      const calls = mockFetchManual()

      renderHook(() => useEvolution(charizard))

      expect(calls).toHaveLength(1)
      expect(calls[0].url).toBe(urls.species(6))
    })

    // La segunda url sale de la respuesta de la primera: no se puede pedir antes.
    it('pide la cadena solo cuando ha llegado la especie', async () => {
      const calls = mockFetchManual()
      renderHook(() => useEvolution(charizard))

      calls[0].resolve(charizardRoutes[urls.species(6)])

      await waitFor(() => expect(calls).toHaveLength(2))
      expect(calls[1].url).toBe(urls.chain(2))
    })

    it('sigue cargando hasta que llegan las dos', async () => {
      const calls = mockFetchManual()
      const { result } = renderHook(() => useEvolution(charizard))
      expect(result.current.loading).toBe(true)

      calls[0].resolve(charizardRoutes[urls.species(6)])
      await waitFor(() => expect(calls).toHaveLength(2))
      expect(result.current.loading).toBe(true)

      calls[1].resolve(charmanderChainResponse)
      await waitFor(() => expect(result.current.loading).toBe(false))
    })
  })

  describe('evoluciones', () => {
    it('devuelve la cadena aplanada', async () => {
      mockFetch(charizardRoutes)

      const { result } = renderHook(() => useEvolution(charizard))

      await waitFor(() => expect(result.current.loading).toBe(false))
      expect(result.current.evolutions).toEqual([
        { id: 4, name: 'charmander', label: null },
        { id: 5, name: 'charmeleon', label: 'Nv. 16' },
        { id: 6, name: 'charizard', label: 'Nv. 36' },
      ])
    })

    it('da la misma cadena para cualquier pokémon de la familia', async () => {
      mockFetch(charizardRoutes)

      const { result } = renderHook(() => useEvolution(charmander))

      await waitFor(() => expect(result.current.loading).toBe(false))
      expect(result.current.evolutions.map(ev => ev.name)).toEqual(
        ['charmander', 'charmeleon', 'charizard'],
      )
    })
  })

  describe('formas', () => {
    it('devuelve las formas alternativas con id, nombre completo y etiqueta corta', async () => {
      mockFetch(charizardRoutes)

      const { result } = renderHook(() => useEvolution(charizard))

      await waitFor(() => expect(result.current.loading).toBe(false))
      expect(result.current.forms).toEqual([
        { id: 10034, name: 'charizard-mega-x', label: 'mega-x' },
        { id: 10035, name: 'charizard-mega-y', label: 'mega-y' },
        { id: 10196, name: 'charizard-gmax', label: 'gmax' },
      ])
    })

    // El filtro que puse al revés: solo salía el pokémon base.
    it('no incluye la forma por defecto, que ya sale en la cadena', async () => {
      mockFetch(charizardRoutes)

      const { result } = renderHook(() => useEvolution(charizard))

      await waitFor(() => expect(result.current.loading).toBe(false))
      expect(result.current.forms.map(form => form.name)).not.toContain('charizard')
    })

    it('un pokémon sin formas devuelve una lista vacía', async () => {
      mockFetch(charizardRoutes)

      const { result } = renderHook(() => useEvolution(charmander))

      await waitFor(() => expect(result.current.loading).toBe(false))
      expect(result.current.forms).toEqual([])
    })

    // Las formas dependen solo de la especie: están antes que las evoluciones.
    it('las formas están disponibles en cuanto llega la especie', async () => {
      const calls = mockFetchManual()
      const { result } = renderHook(() => useEvolution(charizard))

      calls[0].resolve(charizardRoutes[urls.species(6)])

      await waitFor(() => expect(result.current.forms).toHaveLength(3))
      expect(result.current.evolutions).toEqual([])
    })
  })

  describe('errores', () => {
    it('devuelve el error si falla la especie, y no pide la cadena', async () => {
      const fetchMock = mockFetch({ [urls.species(6)]: httpError(404) })

      const { result } = renderHook(() => useEvolution(charizard))

      await waitFor(() => expect(result.current.error).not.toBeNull())
      expect(result.current.error.message).toBe('Error 404')
      expect(fetchMock).toHaveBeenCalledTimes(1)
    })

    it('devuelve el error si falla la cadena', async () => {
      mockFetch({
        [urls.species(6)]: charizardRoutes[urls.species(6)],
        [urls.chain(2)]: httpError(500),
      })

      const { result } = renderHook(() => useEvolution(charizard))

      await waitFor(() => expect(result.current.error).not.toBeNull())
      expect(result.current.error.message).toBe('Error 500')
      expect(result.current.evolutions).toEqual([])
    })
  })
})
