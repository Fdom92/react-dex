export const API_URL = 'https://pokeapi.co/api/v2'
export const PAGE_SIZE = 20
export const FAVORITES_KEY = 'pokedex:favorites'

export const TYPES = [
  'normal', 'fire', 'water', 'grass', 'electric', 'ice',
  'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
  'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'
]

// La lista de la API solo trae { name, url }.
// El id va al final de la url: https://pokeapi.co/api/v2/pokemon/25/
export const getIdFromUrl = (url) => Number(url.split('/').filter(Boolean).pop())

export const getImageUrl = (id, shiny) => {
  if (shiny) {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${id}.png`  
  } else {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`
  }
}

