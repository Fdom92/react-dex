import { describe, expect, it, vi } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockIntersectionObserver, renderWithPokedex } from '../test/helpers'
import { PokemonInfiniteList } from './PokemonInfiniteList'

// SCROLL INFINITO
// jsdom no tiene IntersectionObserver ni scroll de verdad. Se sustituye por
// uno falso (mockIntersectionObserver) y el test dice cuándo "se llega al
// final" con io.reachEnd().
// Hay que simularlo en TODOS los tests de este componente: sin él, el
// efecto rompería con "IntersectionObserver is not defined".

const pokemons = [
  { id: 1, name: 'bulbasaur' },
  { id: 4, name: 'charmander' },
  { id: 7, name: 'squirtle' },
]

function renderList(props = {}) {
  const io = mockIntersectionObserver()
  const defaults = {
    pokemons,
    favorites: [],
    loading: false,
    hasMore: true,
    onToggleFavorite: vi.fn(),
    onLoadMore: vi.fn(),
  }
  const utils = renderWithPokedex(<PokemonInfiniteList {...defaults} {...props} />)

  return { io, ...utils }
}

// La tarjeta (<li>) que contiene ese nombre.
const card = (name) => screen.getByText(name).closest('li')

describe('PokemonInfiniteList', () => {
  describe('lista', () => {
    it('pinta una tarjeta por pokémon', () => {
      renderList()

      expect(screen.getAllByRole('listitem')).toHaveLength(3)
    })

    it('respeta el orden que recibe', () => {
      renderList()

      const names = screen.getAllByRole('listitem').map(item => within(item).getByRole('strong').textContent)

      expect(names).toEqual(['bulbasaur', 'charmander', 'squirtle'])
    })

    it('no pinta la lista si no hay pokémon', () => {
      renderList({ pokemons: [] })

      expect(screen.queryByRole('list')).not.toBeInTheDocument()
    })
  })

  describe('favoritos', () => {
    // isFavorite se calcula por tarjeta: pasando el array entero salían todas.
    it('marca como favoritas solo las que están en la lista de favoritos', () => {
      renderList({ favorites: ['charmander'] })

      expect(within(card('charmander')).getByRole('button')).toHaveTextContent('★')
      expect(within(card('bulbasaur')).getByRole('button')).toHaveTextContent('☆')
      expect(within(card('squirtle')).getByRole('button')).toHaveTextContent('☆')
    })

    it('con la lista de favoritos vacía no marca ninguna', () => {
      renderList({ favorites: [] })

      expect(screen.queryByRole('button', { name: '★' })).not.toBeInTheDocument()
    })

    it('avisa al padre al pulsar una estrella', async () => {
      const user = userEvent.setup()
      const onToggleFavorite = vi.fn()
      renderList({ onToggleFavorite })

      await user.click(within(card('squirtle')).getByRole('button'))

      expect(onToggleFavorite).toHaveBeenCalledWith('squirtle')
    })
  })

  describe('selección (contexto)', () => {
    it('al principio no hay ninguna tarjeta seleccionada', () => {
      renderList()

      expect(document.querySelectorAll('.is-selected')).toHaveLength(0)
    })

    it('al hacer click se selecciona esa tarjeta, y solo esa', async () => {
      const user = userEvent.setup()
      renderList()

      await user.click(screen.getByText('charmander'))

      expect(card('charmander')).toHaveClass('is-selected')
      expect(card('bulbasaur')).not.toHaveClass('is-selected')
      expect(card('squirtle')).not.toHaveClass('is-selected')
    })

    it('seleccionar otra quita la marca de la anterior', async () => {
      const user = userEvent.setup()
      renderList()

      await user.click(screen.getByText('charmander'))
      await user.click(screen.getByText('squirtle'))

      expect(card('squirtle')).toHaveClass('is-selected')
      expect(card('charmander')).not.toHaveClass('is-selected')
    })
  })

  describe('cargar más al llegar al final', () => {
    it('observa el centinela, que está después de la lista', () => {
      const { io } = renderList()

      expect(io.active).toHaveLength(1)
      const [sentinel] = io.active[0].elements
      expect(sentinel.previousElementSibling).toBe(screen.getByRole('list'))
    })

    it('avisa al padre cuando el centinela entra en pantalla', () => {
      const onLoadMore = vi.fn()
      const { io } = renderList({ onLoadMore })

      io.reachEnd()

      expect(onLoadMore).toHaveBeenCalledTimes(1)
    })

    // El callback del observador también salta cuando el centinela SALE.
    it('no avisa cuando el centinela sale de pantalla', () => {
      const onLoadMore = vi.fn()
      const { io } = renderList({ onLoadMore })

      io.leaveEnd()

      expect(onLoadMore).not.toHaveBeenCalled()
    })

    // Sin esta guarda se pedía la página 1 antes de llegar la 0.
    it('mientras carga no observa nada', () => {
      const { io } = renderList({ loading: true })

      expect(io.active).toHaveLength(0)
    })

    it('cuando no queda nada por cargar no observa nada', () => {
      const { io } = renderList({ hasMore: false })

      expect(io.active).toHaveLength(0)
    })

    // Las dependencias del efecto: al cambiar loading se rehace el observador.
    it('vuelve a observar cuando termina la carga', () => {
      const onLoadMore = vi.fn()
      const { io, rerender } = renderList({ loading: true, onLoadMore })

      rerender(
        <PokemonInfiniteList
          pokemons={pokemons}
          favorites={[]}
          loading={false}
          hasMore
          onToggleFavorite={vi.fn()}
          onLoadMore={onLoadMore}
        />,
      )

      expect(io.active).toHaveLength(1)
    })

    it('deja de observar cuando empieza una carga', () => {
      const { io, rerender } = renderList({ loading: false })

      rerender(
        <PokemonInfiniteList
          pokemons={pokemons}
          favorites={[]}
          loading
          hasMore
          onToggleFavorite={vi.fn()}
          onLoadMore={vi.fn()}
        />,
      )

      expect(io.active).toHaveLength(0)
    })

    // El cleanup del efecto.
    it('desconecta el observador al desmontar', () => {
      const { io, unmount } = renderList()

      unmount()

      expect(io.observers[0].disconnected).toBe(true)
      expect(io.active).toHaveLength(0)
    })
  })
})
