import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { getImageUrl } from '../constants'
import { PokedexProbe, renderWithPokedex } from '../test/helpers'
import { PokemonCard } from './PokemonCard'

// COMPONENTE QUE LEE EL CONTEXTO
// PokemonCard llama a usePokedex(), así que hay que pintarlo dentro del
// proveedor: renderWithPokedex en vez de render.

const pikachu = { id: 25, name: 'pikachu' }

function renderCard(props = {}) {
  const defaults = {
    pokemon: pikachu,
    isSelected: false,
    isFavorite: false,
    onSelect: vi.fn(),
    onToggleFavorite: vi.fn(),
  }
  return renderWithPokedex(
    <ul>
      <PokemonCard {...defaults} {...props} />
      <PokedexProbe />
    </ul>,
  )
}

describe('PokemonCard', () => {
  describe('contenido', () => {
    it('muestra el nombre', () => {
      renderCard()

      expect(screen.getByText('pikachu')).toBeInTheDocument()
    })

    it('muestra el id con cuatro cifras y almohadilla', () => {
      renderCard()

      expect(screen.getByText('#0025')).toBeInTheDocument()
    })

    it('no recorta los ids de más de cuatro cifras', () => {
      renderCard({ pokemon: { id: 10034, name: 'charizard-mega-x' } })

      expect(screen.getByText('#10034')).toBeInTheDocument()
    })

    it('pinta la imagen del pokémon', () => {
      renderCard()

      expect(screen.getByRole('img', { name: 'pikachu' })).toHaveAttribute('src', getImageUrl(25, false))
    })
  })

  describe('selección', () => {
    it('avisa con el id al hacer click en la tarjeta', async () => {
      const user = userEvent.setup()
      const onSelect = vi.fn()
      renderCard({ onSelect })

      await user.click(screen.getByText('pikachu'))

      expect(onSelect).toHaveBeenCalledWith(25)
    })

    // El bug de onClick={onSelect(...)}: se llamaba al pintar, sin click.
    it('no avisa al pintarse, solo al hacer click', () => {
      const onSelect = vi.fn()

      renderCard({ onSelect })

      expect(onSelect).not.toHaveBeenCalled()
    })

    it('lleva la clase is-selected solo cuando está seleccionada', () => {
      const { unmount } = renderCard({ isSelected: true })
      expect(screen.getByRole('listitem')).toHaveClass('is-selected')
      unmount()

      renderCard({ isSelected: false })
      expect(screen.getByRole('listitem')).not.toHaveClass('is-selected')
    })
  })

  describe('favorito', () => {
    it('enseña la estrella vacía si no es favorito', () => {
      renderCard({ isFavorite: false })

      expect(screen.getByRole('button', { name: '☆' })).not.toHaveClass('is-favorite')
    })

    it('enseña la estrella llena si es favorito', () => {
      renderCard({ isFavorite: true })

      expect(screen.getByRole('button', { name: '★' })).toHaveClass('is-favorite')
    })

    it('avisa con el nombre al pulsar la estrella', async () => {
      const user = userEvent.setup()
      const onToggleFavorite = vi.fn()
      renderCard({ onToggleFavorite })

      await user.click(screen.getByRole('button', { name: '☆' }))

      expect(onToggleFavorite).toHaveBeenCalledWith('pikachu')
    })

    // stopPropagation: la estrella está dentro del <li> clicable.
    it('pulsar la estrella no selecciona la tarjeta', async () => {
      const user = userEvent.setup()
      const onSelect = vi.fn()
      renderCard({ onSelect })

      await user.click(screen.getByRole('button', { name: '☆' }))

      expect(onSelect).not.toHaveBeenCalled()
    })
  })

  describe('modo shiny (contexto)', () => {
    it('cambia a la imagen shiny cuando se activa en el contexto', async () => {
      const user = userEvent.setup()
      renderCard()

      await user.click(screen.getByRole('button', { name: 'probe: cambiar shiny' }))

      expect(screen.getByRole('img', { name: 'pikachu' })).toHaveAttribute('src', getImageUrl(25, true))
    })
  })
})
