import { describe, expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { getImageUrl } from '../constants'
import { charizardRoutes, urls } from '../test/fixtures'
import { httpError, mockFetch, mockFetchManual, PokedexProbe, renderWithPokedex } from '../test/helpers'
import { EvolutionDetail } from './EvolutionDetail'

// COMPONENTE QUE PIDE SUS DATOS
// EvolutionDetail llama a useEvolution, que hace dos peticiones encadenadas.
// Los datos llegan después del primer render, así que se busca con findBy...
// en vez de getBy...:
//   getBy   -> tiene que estar YA; si no, falla
//   findBy  -> espera hasta que aparezca (devuelve una promesa: lleva await)
//   queryBy -> como getBy pero devuelve null; para comprobar que algo NO está

// El pokémon tal como lo entrega usePokemon.
const charizard = { id: 6, name: 'charizard', speciesUrl: urls.species(6) }
const charmander = { id: 4, name: 'charmander', speciesUrl: urls.species(4) }

function renderEvolutions(pokemon = charizard) {
  return renderWithPokedex(
    <>
      <EvolutionDetail pokemon={pokemon} />
      <PokedexProbe />
    </>,
  )
}

// Los botones de la cadena de evoluciones (no los de las formas).
async function findEvolutionButtons() {
  await screen.findByRole('button', { name: 'charizard' })
  const [chainList] = screen.getAllByRole('list')
  return within(chainList).getAllByRole('button')
}

describe('EvolutionDetail', () => {
  describe('estados', () => {
    it('muestra "Cargando..." mientras llegan los datos', () => {
      mockFetchManual()

      renderEvolutions()

      expect(screen.getByText('Cargando...')).toBeInTheDocument()
    })

    it('muestra el error si falla la petición', async () => {
      mockFetch({ [urls.species(6)]: httpError(404) })

      renderEvolutions()

      expect(await screen.findByText('Error 404')).toHaveClass('is-error')
    })
  })

  describe('cadena de evoluciones', () => {
    it('pinta todas las evoluciones en orden', async () => {
      mockFetch(charizardRoutes)
      renderEvolutions()

      const buttons = await findEvolutionButtons()

      expect(buttons.map(button => button.textContent)).toEqual(['charmander', 'charmeleon', 'charizard'])
    })

    it('pinta la imagen de cada evolución', async () => {
      mockFetch(charizardRoutes)
      renderEvolutions()

      const buttons = await findEvolutionButtons()

      const sources = buttons.map(button => button.querySelector('img').getAttribute('src'))
      expect(sources).toEqual([4, 5, 6].map(id => getImageUrl(id, false)))
    })

    it('pone el nivel entre una evolución y la siguiente', async () => {
      mockFetch(charizardRoutes)
      renderEvolutions()
      await findEvolutionButtons()

      expect(screen.getByText('Nv. 16')).toBeInTheDocument()
      expect(screen.getByText('Nv. 36')).toBeInTheDocument()
    })

    // index > 0: delante de la forma base no hay flecha.
    it('hay una flecha menos que evoluciones', async () => {
      mockFetch(charizardRoutes)
      renderEvolutions()
      await findEvolutionButtons()

      expect(screen.getAllByText('→')).toHaveLength(2)
    })

    it('marca como actual la evolución que es el pokémon del panel', async () => {
      mockFetch(charizardRoutes)
      renderEvolutions(charizard)

      const buttons = await findEvolutionButtons()

      const current = buttons.filter(button => button.getAttribute('aria-current') === 'true')
      expect(current.map(button => button.textContent)).toEqual(['charizard'])
      expect(current[0]).toHaveClass('is-current')
    })

    it('la actual cambia según el pokémon que recibe', async () => {
      mockFetch(charizardRoutes)
      renderEvolutions(charmander)

      await findEvolutionButtons()

      expect(screen.getByRole('button', { name: 'charmander' })).toHaveAttribute('aria-current', 'true')
      expect(screen.getByRole('button', { name: 'charizard' })).not.toHaveAttribute('aria-current')
    })
  })

  describe('formas alternativas', () => {
    it('pinta el título y las formas con su nombre corto', async () => {
      mockFetch(charizardRoutes)
      renderEvolutions(charizard)

      expect(await screen.findByRole('heading', { name: 'Forms' })).toBeInTheDocument()
      expect(screen.getByText('mega-x')).toBeInTheDocument()
      expect(screen.getByText('mega-y')).toBeInTheDocument()
      expect(screen.getByText('gmax')).toBeInTheDocument()
    })

    // El texto visible es el corto; el nombre accesible, el completo.
    it('cada forma tiene como nombre accesible el nombre completo', async () => {
      mockFetch(charizardRoutes)
      renderEvolutions(charizard)

      expect(await screen.findByRole('button', { name: 'charizard-mega-x' })).toHaveTextContent('mega-x')
    })

    // forms.length > 0 &&: sin formas no sale ni el título ni un "0" suelto.
    it('no pinta la sección si el pokémon no tiene formas', async () => {
      mockFetch(charizardRoutes)
      renderEvolutions(charmander)
      await findEvolutionButtons()

      expect(screen.queryByRole('heading', { name: 'Forms' })).not.toBeInTheDocument()
      expect(screen.getAllByRole('list')).toHaveLength(1)
      expect(screen.queryByText('0')).not.toBeInTheDocument()
    })
  })

  describe('seleccionar desde el detalle (contexto)', () => {
    it('pulsar una evolución la selecciona por su id', async () => {
      const user = userEvent.setup()
      mockFetch(charizardRoutes)
      renderEvolutions(charizard)

      await user.click(await screen.findByRole('button', { name: 'charmander' }))

      expect(screen.getByLabelText('seleccionado')).toHaveTextContent('4')
    })

    it('pulsar una forma la selecciona por su id', async () => {
      const user = userEvent.setup()
      mockFetch(charizardRoutes)
      renderEvolutions(charizard)

      await user.click(await screen.findByRole('button', { name: 'charizard-mega-x' }))

      expect(screen.getByLabelText('seleccionado')).toHaveTextContent('10034')
    })

    // La flecha es decorativa: tuvo un onClick por error.
    it('pulsar una flecha no selecciona nada', async () => {
      const user = userEvent.setup()
      mockFetch(charizardRoutes)
      renderEvolutions(charizard)
      await findEvolutionButtons()

      await user.click(screen.getByText('Nv. 16'))

      expect(screen.getByLabelText('seleccionado')).toHaveTextContent('null')
    })
  })

  describe('modo shiny (contexto)', () => {
    it('cambia evoluciones y formas a shiny', async () => {
      const user = userEvent.setup()
      mockFetch(charizardRoutes)
      const { container } = renderEvolutions(charizard)
      await findEvolutionButtons()

      await user.click(screen.getByRole('button', { name: 'probe: cambiar shiny' }))

      const sources = [...container.querySelectorAll('img')].map(img => img.getAttribute('src'))
      expect(sources).toHaveLength(6)
      expect(sources.every(src => src.includes('/shiny/'))).toBe(true)
    })
  })
})
