import { TYPES } from '../constants'

// Inputs controlados: el valor vive en App. Aquí solo se pinta (value / checked)
// y se avisa del cambio (onChange).
// En el checkbox es checked y event.target.checked, no value.
// preventDefault en el form para que Enter no recargue la página.
//
// CONCEPTO · Input controlado
// El input no guarda su propio valor: muestra lo que dice el estado.
// Ciclo de una tecla: tecleo -> onChange -> onSearchChange(texto) -> setSearch
// en App -> App se repinta -> me llega search nuevo -> el input lo muestra.
// Si quitara el onChange, el input se quedaría congelado: React siempre
// vuelve a poner el value que le paso.
// Ventaja: App sabe en todo momento qué hay escrito y puede filtrar con ello.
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
