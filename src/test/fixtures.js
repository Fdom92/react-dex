import { API_URL, PAGE_SIZE } from '../constants'

// DATOS DE PRUEBA
// Respuestas con la forma que devuelve PokeAPI, recortadas a los campos que
// usa la app. Las fábricas (make...) rellenan valores por defecto para que
// cada test solo escriba lo que le importa.

// Urls que pide la app, en un solo sitio para no escribirlas a mano.
export const urls = {
  list: (page = 0) => `${API_URL}/pokemon?limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}`,
  pokemon: (id) => `${API_URL}/pokemon/${id}`,
  species: (id) => `${API_URL}/pokemon-species/${id}/`,
  chain: (id) => `${API_URL}/evolution-chain/${id}/`,
  type: (name) => `${API_URL}/type/${name}`,
}

// Los 20 primeros, en el orden real de la API.
export const FIRST_PAGE_NAMES = [
  'bulbasaur', 'ivysaur', 'venusaur', 'charmander', 'charmeleon',
  'charizard', 'squirtle', 'wartortle', 'blastoise', 'caterpie',
  'metapod', 'butterfree', 'weedle', 'kakuna', 'beedrill',
  'pidgey', 'pidgeotto', 'pidgeot', 'rattata', 'raticate',
]

// Respuesta de /pokemon?limit=20&offset=...
// La página 0 trae los nombres reales; las demás, nombres inventados.
export function makeListResponse(page = 0, count = 1351) {
  const results = Array.from({ length: PAGE_SIZE }, (_, index) => {
    const id = page * PAGE_SIZE + index + 1
    const name = page === 0 ? FIRST_PAGE_NAMES[index] : `pokemon-${id}`
    return { name, url: `${API_URL}/pokemon/${id}/` }
  })

  return { count, results }
}

// Respuesta de /pokemon/{id}
export function makePokemonResponse({
  id,
  name,
  types = ['normal'],
  height = 10,
  weight = 100,
  stats = { hp: 50, attack: 50, defense: 50, 'special-attack': 50, 'special-defense': 50, speed: 50 },
  speciesId = id,
}) {
  return {
    id,
    name,
    height,
    weight,
    types: types.map(type => ({ type: { name: type } })),
    stats: Object.entries(stats).map(([statName, value]) => ({ base_stat: value, stat: { name: statName } })),
    species: { name, url: urls.species(speciesId) },
  }
}

// Respuesta de /pokemon-species/{id}/
// forms: [{ id, name }] con las formas que NO son la de por defecto.
export function makeSpeciesResponse({ id, name, chainId, forms = [] }) {
  return {
    id,
    name,
    evolution_chain: { url: urls.chain(chainId) },
    varieties: [
      { is_default: true, pokemon: { name, url: `${API_URL}/pokemon/${id}/` } },
      ...forms.map(form => ({
        is_default: false,
        pokemon: { name: form.name, url: `${API_URL}/pokemon/${form.id}/` },
      })),
    ],
  }
}

// --- La familia de charmander, la que usan casi todos los tests ------------

export const charmanderResponse = makePokemonResponse({ id: 4, name: 'charmander', types: ['fire'] })

export const charizardResponse = makePokemonResponse({
  id: 6,
  name: 'charizard',
  types: ['fire', 'flying'],
  height: 17,
  weight: 905,
  stats: { hp: 78, attack: 84, defense: 78, 'special-attack': 109, 'special-defense': 85, speed: 100 },
})

export const charmanderSpecies = makeSpeciesResponse({ id: 4, name: 'charmander', chainId: 2 })

export const charizardSpecies = makeSpeciesResponse({
  id: 6,
  name: 'charizard',
  chainId: 2,
  forms: [
    { id: 10034, name: 'charizard-mega-x' },
    { id: 10035, name: 'charizard-mega-y' },
    { id: 10196, name: 'charizard-gmax' },
  ],
})

// Respuesta de /evolution-chain/2/
export const charmanderChainResponse = {
  chain: {
    species: { name: 'charmander', url: urls.species(4) },
    evolution_details: [],
    evolves_to: [
      {
        species: { name: 'charmeleon', url: urls.species(5) },
        evolution_details: [{ min_level: 16, item: null, trigger: { name: 'level-up' } }],
        evolves_to: [
          {
            species: { name: 'charizard', url: urls.species(6) },
            evolution_details: [{ min_level: 36, item: null, trigger: { name: 'level-up' } }],
            evolves_to: [],
          },
        ],
      },
    ],
  },
}

// Respuesta de /type/fire (solo los que caen en la primera página)
export const fireTypeResponse = {
  pokemon: [
    { pokemon: { name: 'charmander', url: `${API_URL}/pokemon/4/` } },
    { pokemon: { name: 'charmeleon', url: `${API_URL}/pokemon/5/` } },
    { pokemon: { name: 'charizard', url: `${API_URL}/pokemon/6/` } },
  ],
}

// Mapa de rutas listo para mockFetch con todo lo de charizard y charmander.
export const charizardRoutes = {
  [urls.pokemon(6)]: charizardResponse,
  [urls.species(6)]: charizardSpecies,
  [urls.pokemon(4)]: charmanderResponse,
  [urls.species(4)]: charmanderSpecies,
  [urls.chain(2)]: charmanderChainResponse,
}
