# ex-pokedex

Proyecto extra para practicar `useState`, `useEffect` y custom hooks con [PokeAPI](https://pokeapi.co/).

Los estilos (`App.css`) y el cableado de `App.jsx` están hechos. Faltan los componentes y los hooks: busca los `TODO`. Cada componente lista sus props y las clases CSS que puede usar.

## Fases

| Fase | Objetivo | Archivos |
|---|---|---|
| 1 | Lista paginada | `hooks/useFetch.js`, `hooks/usePokemonList.js`, `components/PokemonList.jsx`, `components/PokemonCard.jsx`, `components/Pagination.jsx` |
| 2 | Detalle al hacer click + cancelar peticiones | `hooks/usePokemon.js`, `hooks/useFetch.js` (AbortController), `components/PokemonDetail.jsx` |
| 3 | Buscador con debounce | `components/Filters.jsx`, `hooks/useDebounce.js`, `App.jsx` (filteredPokemons) |
| 4 | Favoritos persistentes | `hooks/useLocalStorage.js`, `App.jsx` (toggleFavorite, filteredPokemons) |
| 5 | Filtro por tipo | hook nuevo `usePokemonsByType`, `App.jsx` (filteredPokemons) |

Cada hook y componente tiene `console.log('... sin implementar')`. Bórralo al implementarlo.

## Endpoints

- Lista: `https://pokeapi.co/api/v2/pokemon?limit=20&offset=0`
- Detalle: `https://pokeapi.co/api/v2/pokemon/{name}`
- Por tipo: `https://pokeapi.co/api/v2/type/{type}`

## Arrancar

```bash
npm run dev
```
