import { TYPES } from '../constants'

export function Filters({ search, onSearchChange, type, onTypeChange, onlyFavorites, onOnlyFavoritesChange }) {
  return (
    <form className='filters' onSubmit={(event) => {event.preventDefault()}}>
      <input
        type='search'
        placeholder='Buscar Pokémon'
        aria-label='Buscar Pokémon'
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
      />

      <select
        aria-label='Filtrar por tipo'
        value={type}
        onChange={(event) => onTypeChange(event.target.value)}
      >
        <option value=''>Todos los tipos</option>
        {TYPES.map((type) => (
          <option key={type} value={type}>{type}</option>
        ))}
      </select>

      <label>
        <input
          type='checkbox'
          checked={onlyFavorites}
          onChange={(event) => onOnlyFavoritesChange(event.target.checked)}
        />
        Solo favoritos
      </label>
    </form>
  )
}
