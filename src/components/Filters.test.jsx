import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Filters } from './Filters'
import { TYPES } from '../constants'

// EJEMPLO 2 · Componente
// Se pinta el componente en un navegador simulado y se usa como lo haría una
// persona: buscar algo en pantalla, escribir, hacer click.
//
// render   -> pinta el componente
// screen   -> busca en lo pintado. Mejor por rol o texto (lo que ve el usuario)
//             que por clase CSS: getByRole, getByLabelText, getByText
// userEvent -> simula teclado y ratón. Siempre con await
// vi.fn()  -> función falsa que apunta cómo la llaman; sirve para comprobar
//             que el componente avisa al padre

// Filters necesita las seis props para pintarse. Esta función las rellena con
// valores por defecto y deja cambiar solo las que interesan en cada test.
function renderFilters(props = {}) {
  const defaults = {
    search: '',
    onSearchChange: vi.fn(),
    type: '',
    onTypeChange: vi.fn(),
    onlyFavorites: false,
    onOnlyFavoritesChange: vi.fn(),
  }
  return render(<Filters {...defaults} {...props} />)
}

describe('Filters', () => {
  it('muestra en el buscador el texto que recibe por props', () => {
    renderFilters({ search: 'pika' })

    expect(screen.getByRole('searchbox', { name: 'Buscar Pokémon' })).toHaveValue('pika')
  })

  it('avisa al padre al escribir en el buscador', async () => {
    const user = userEvent.setup()
    const onSearchChange = vi.fn()
    renderFilters({ onSearchChange })

    await user.type(screen.getByRole('searchbox'), 'p')

    expect(onSearchChange).toHaveBeenCalledWith('p')
  })

  it('avisa al padre con el tipo elegido al cambiar el select', async () => {
    const user = userEvent.setup()
    const onTypeChange = vi.fn()
    renderFilters({ onTypeChange })

    await user.selectOptions(screen.getByRole('combobox'), 'poison')
    expect(onTypeChange).toHaveBeenCalledWith('poison')
  })

  it('avisa al padre con true al marcar "Solo favoritos"', async () => {
    const user = userEvent.setup()
    const onOnlyFavoritesChange = vi.fn()
    renderFilters({ onOnlyFavoritesChange })

    await user.click(screen.getByRole('checkbox'))
    expect(onOnlyFavoritesChange).toHaveBeenCalledWith(true)
  })
  
  it('pinta una opción por cada tipo, más "Todos los tipos"', () => {
    renderFilters()
    expect(screen.getAllByRole('option')).toHaveLength(TYPES.length + 1)
  })
})
