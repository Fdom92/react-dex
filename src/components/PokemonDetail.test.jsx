import { describe, expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { getImageUrl } from '../constants'
import { charizardRoutes, urls } from '../test/fixtures'
import { httpError, mockFetch, mockFetchManual, PokedexProbe, renderWithPokedex } from '../test/helpers'
import { PokemonDetail } from './PokemonDetail'

// PokemonDetail no recibe props: lee del contexto qué pokémon está
// seleccionado. Para seleccionar uno desde el test se usa el botón de
// PokedexProbe, que llama a selectPokemon con el id indicado.

function renderDetail(selectId = 6) {
  return renderWithPokedex(
    <>
      <PokemonDetail />
      <PokedexProbe selectId={selectId} />
    </>,
  )
}

async function selectPokemon(user) {
  await user.click(screen.getByRole('button', { name: 'probe: seleccionar' }))
}

describe('PokemonDetail', () => {
  describe('sin selección', () => {
    it('pide que se seleccione un pokémon', () => {
      const fetchMock = mockFetch({})

      renderDetail()

      expect(screen.getByText('Selecciona un pokemon')).toBeInTheDocument()
      expect(fetchMock).not.toHaveBeenCalled()
    })

    // Los returns tempranos van dentro del <aside> para que no desaparezca.
    it('el panel existe aunque no haya nada seleccionado', () => {
      mockFetch({})

      renderDetail()

      expect(screen.getByRole('complementary')).toBeInTheDocument()
    })
  })

  describe('estados', () => {
    it('muestra "Cargando..." tras seleccionar, mientras llegan los datos', async () => {
      const user = userEvent.setup()
      mockFetchManual()
      renderDetail()

      await selectPokemon(user)

      expect(within(screen.getByRole('complementary')).getByText('Cargando...')).toBeInTheDocument()
    })

    it('pide el pokémon seleccionado por su id', async () => {
      const user = userEvent.setup()
      const calls = mockFetchManual()
      renderDetail(6)

      await selectPokemon(user)

      expect(calls[0].url).toBe(urls.pokemon(6))
    })

    it('muestra el error si el pokémon no existe', async () => {
      const user = userEvent.setup()
      mockFetch({ [urls.pokemon(6)]: httpError(404) })
      renderDetail()

      await selectPokemon(user)

      expect(await screen.findByText('Error 404')).toHaveClass('is-error')
      expect(screen.getByRole('complementary')).toBeInTheDocument()
    })
  })

  describe('detalle', () => {
    async function renderCharizard() {
      const user = userEvent.setup()
      mockFetch(charizardRoutes)
      const utils = renderDetail(6)
      await selectPokemon(user)
      await screen.findByRole('heading', { name: 'charizard' })
      return { user, ...utils }
    }

    it('muestra el nombre como título', async () => {
      await renderCharizard()

      expect(screen.getByRole('heading', { level: 2, name: 'charizard' })).toBeInTheDocument()
    })

    it('muestra la imagen grande del pokémon', async () => {
      await renderCharizard()

      expect(screen.getByRole('img', { name: 'charizard' })).toHaveAttribute('src', getImageUrl(6, false))
    })

    it('pinta cada tipo con su clase de color', async () => {
      await renderCharizard()

      expect(screen.getByText('fire')).toHaveClass('type', 'type-fire')
      expect(screen.getByText('flying')).toHaveClass('type', 'type-flying')
    })

    // La API da decímetros y hectogramos.
    it('convierte altura y peso a metros y kilos', async () => {
      await renderCharizard()

      expect(screen.getByText('Height 1.7m / Weight 90.5kgs')).toBeInTheDocument()
    })

    it('pinta las seis stats con su valor', async () => {
      await renderCharizard()

      const bars = screen.getAllByRole('progressbar')

      expect(bars.map(bar => bar.value)).toEqual([78, 84, 78, 109, 85, 100])
      expect(bars.every(bar => bar.max === 255)).toBe(true)
      expect(screen.getByText('special-attack')).toBeInTheDocument()
    })

    // Composición: el detalle incluye a EvolutionDetail.
    it('incluye la cadena de evoluciones y las formas', async () => {
      await renderCharizard()

      expect(await screen.findByRole('button', { name: 'charmeleon' })).toBeInTheDocument()
      expect(await screen.findByRole('heading', { name: 'Forms' })).toBeInTheDocument()
    })
  })

  describe('navegar desde el detalle', () => {
    it('al pulsar una evolución carga el detalle de ese pokémon', async () => {
      const user = userEvent.setup()
      mockFetch(charizardRoutes)
      renderDetail(6)
      await selectPokemon(user)

      await user.click(await screen.findByRole('button', { name: 'charmander' }))

      expect(await screen.findByRole('heading', { level: 2, name: 'charmander' })).toBeInTheDocument()
      expect(screen.getByLabelText('seleccionado')).toHaveTextContent('4')
    })
  })

  describe('modo shiny (contexto)', () => {
    it('cambia la imagen grande a shiny', async () => {
      const user = userEvent.setup()
      mockFetch(charizardRoutes)
      renderDetail(6)
      await selectPokemon(user)
      await screen.findByRole('heading', { name: 'charizard' })

      await user.click(screen.getByRole('button', { name: 'probe: cambiar shiny' }))

      expect(screen.getByRole('img', { name: 'charizard' })).toHaveAttribute('src', getImageUrl(6, true))
    })
  })
})
