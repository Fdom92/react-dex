import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Filters } from './Filters'
import { TYPES } from '../constants'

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
