import { describe, expect, it } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FAVORITES_KEY, PAGE_SIZE } from './constants'
import { charizardRoutes, fireTypeResponse, makeListResponse, urls } from './test/fixtures'
import { mockFetch, mockFetchManual, mockIntersectionObserver, renderWithPokedex } from './test/helpers'
import App from './App'

// TESTS DE INTEGRACIÓN
// Los demás archivos prueban cada pieza por separado. Aquí se monta la app
// entera (con su proveedor) y se usa como una persona: escribir en el
// buscador, marcar favoritos, abrir un pokémon. Solo se simula lo de fuera:
// la red (fetch) y el scroll (IntersectionObserver).
//
// Son más lentos y, si fallan, dicen menos sobre dónde está el problema.
// A cambio comprueban lo que los otros no pueden: que las piezas encajan.

const routes = {
  [urls.list(0)]: makeListResponse(0),
  [urls.list(1)]: makeListResponse(1),
  [urls.type('fire')]: fireTypeResponse,
  ...charizardRoutes,
}

// Monta la app y espera a que llegue la primera página.
async function renderApp({ fetchRoutes = routes } = {}) {
  const user = userEvent.setup()
  const io = mockIntersectionObserver()
  const fetchMock = mockFetch(fetchRoutes)
  renderWithPokedex(<App />)
  await screen.findByText('bulbasaur')

  return { user, io, fetchMock }
}

// Nombres de las tarjetas que hay en pantalla, en orden.
// Se buscan por clase porque el panel de detalle también tiene listas.
const cardNames = () => [...document.querySelectorAll('.card-name')].map(node => node.textContent)
const card = (name) => [...document.querySelectorAll('.card')].find(node => within(node).queryByText(name))
const star = (name) => within(card(name)).getByRole('button')
const detail = () => screen.getByRole('complementary')

describe('App', () => {
  describe('carga inicial', () => {
    it('muestra el título y la primera página de pokémon', async () => {
      await renderApp()

      expect(screen.getByRole('heading', { level: 1, name: 'Pokédex' })).toBeInTheDocument()
      expect(cardNames()).toHaveLength(PAGE_SIZE)
      expect(cardNames()[0]).toBe('bulbasaur')
    })

    it('empieza sin ningún pokémon seleccionado', async () => {
      await renderApp()

      expect(within(detail()).getByText('Selecciona un pokemon')).toBeInTheDocument()
    })

    // El bug del #21: el centinela se veía con la lista vacía y se pedía
    // la página 1 antes de que llegara la 0.
    it('no pide la segunda página mientras carga la primera', () => {
      const io = mockIntersectionObserver()
      const calls = mockFetchManual()
      renderWithPokedex(<App />)

      io.reachEnd()

      expect(calls.map(call => call.url)).toEqual([urls.list(0)])
    })
  })

  describe('buscador', () => {
    it('filtra la lista por nombre', async () => {
      const { user } = await renderApp()

      await user.type(screen.getByRole('searchbox'), 'char')

      await waitFor(() => expect(cardNames()).toEqual(['charmander', 'charmeleon', 'charizard']))
    })

    // El toLowerCase que estaba en el lado equivocado.
    it('no distingue mayúsculas de minúsculas', async () => {
      const { user } = await renderApp()

      await user.type(screen.getByRole('searchbox'), 'CHAR')

      await waitFor(() => expect(cardNames()).toEqual(['charmander', 'charmeleon', 'charizard']))
    })

    it('ignora los espacios de alrededor', async () => {
      const { user } = await renderApp()

      await user.type(screen.getByRole('searchbox'), '  pidg  ')

      await waitFor(() => expect(cardNames()).toEqual(['pidgey', 'pidgeotto', 'pidgeot']))
    })

    // El debounce: el input responde al momento, la lista espera.
    it('el texto aparece en el input antes de que se filtre la lista', async () => {
      const { user } = await renderApp()

      await user.type(screen.getByRole('searchbox'), 'char')

      expect(screen.getByRole('searchbox')).toHaveValue('char')
      expect(cardNames()).toHaveLength(PAGE_SIZE)
      await waitFor(() => expect(cardNames()).toHaveLength(3))
    })

    it('al borrar la búsqueda vuelven todos', async () => {
      const { user } = await renderApp()
      await user.type(screen.getByRole('searchbox'), 'char')
      await waitFor(() => expect(cardNames()).toHaveLength(3))

      await user.clear(screen.getByRole('searchbox'))

      await waitFor(() => expect(cardNames()).toHaveLength(PAGE_SIZE))
    })

    it('sin coincidencias no queda ninguna tarjeta', async () => {
      const { user } = await renderApp()

      await user.type(screen.getByRole('searchbox'), 'zzz')

      await waitFor(() => expect(cardNames()).toEqual([]))
    })
  })

  describe('filtro por tipo', () => {
    it('deja solo los pokémon del tipo elegido', async () => {
      const { user, fetchMock } = await renderApp()

      await user.selectOptions(screen.getByRole('combobox'), 'fire')

      await waitFor(() => expect(cardNames()).toEqual(['charmander', 'charmeleon', 'charizard']))
      expect(fetchMock).toHaveBeenCalledWith(urls.type('fire'), expect.anything())
    })

    // El bug de useFetch: al volver a "Todos" seguía filtrando por el último.
    it('al volver a "Todos los tipos" se ven todos otra vez', async () => {
      const { user } = await renderApp()
      await user.selectOptions(screen.getByRole('combobox'), 'fire')
      await waitFor(() => expect(cardNames()).toHaveLength(3))

      await user.selectOptions(screen.getByRole('combobox'), '')

      await waitFor(() => expect(cardNames()).toHaveLength(PAGE_SIZE))
    })

    it('se combina con el buscador', async () => {
      const { user } = await renderApp()

      await user.selectOptions(screen.getByRole('combobox'), 'fire')
      await user.type(screen.getByRole('searchbox'), 'zard')

      await waitFor(() => expect(cardNames()).toEqual(['charizard']))
    })
  })

  describe('favoritos', () => {
    it('marca un pokémon como favorito al pulsar su estrella', async () => {
      const { user } = await renderApp()

      await user.click(star('squirtle'))

      expect(star('squirtle')).toHaveTextContent('★')
      expect(star('bulbasaur')).toHaveTextContent('☆')
    })

    it('lo desmarca al pulsar otra vez', async () => {
      const { user } = await renderApp()

      await user.click(star('squirtle'))
      await user.click(star('squirtle'))

      expect(star('squirtle')).toHaveTextContent('☆')
    })

    // El bug del filter con ===: al quitar uno se borraban todos los demás.
    it('quitar un favorito no toca los otros', async () => {
      const { user } = await renderApp()
      await user.click(star('bulbasaur'))
      await user.click(star('squirtle'))
      await user.click(star('pidgey'))

      await user.click(star('squirtle'))

      expect(star('bulbasaur')).toHaveTextContent('★')
      expect(star('squirtle')).toHaveTextContent('☆')
      expect(star('pidgey')).toHaveTextContent('★')
    })

    it('guarda los favoritos en localStorage', async () => {
      const { user } = await renderApp()

      await user.click(star('squirtle'))
      await user.click(star('pidgey'))

      expect(JSON.parse(localStorage.getItem(FAVORITES_KEY))).toEqual(['squirtle', 'pidgey'])
    })

    // Lo que vería alguien al recargar la página.
    it('recupera los favoritos guardados al arrancar', async () => {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(['charizard']))

      await renderApp()

      expect(star('charizard')).toHaveTextContent('★')
    })

    it('pulsar la estrella no abre el detalle', async () => {
      const { user } = await renderApp()

      await user.click(star('squirtle'))

      expect(within(detail()).getByText('Selecciona un pokemon')).toBeInTheDocument()
    })

    it('"Solo favoritos" deja únicamente los marcados', async () => {
      const { user } = await renderApp()
      await user.click(star('squirtle'))
      await user.click(star('pidgey'))

      await user.click(screen.getByRole('checkbox', { name: 'Solo favoritos' }))

      expect(cardNames()).toEqual(['squirtle', 'pidgey'])
    })

    it('con "Solo favoritos" activo, desmarcar uno lo quita de la lista', async () => {
      const { user } = await renderApp()
      await user.click(star('squirtle'))
      await user.click(star('pidgey'))
      await user.click(screen.getByRole('checkbox', { name: 'Solo favoritos' }))

      await user.click(star('squirtle'))

      expect(cardNames()).toEqual(['pidgey'])
    })

    it('al desactivar "Solo favoritos" vuelven todos', async () => {
      const { user } = await renderApp()
      await user.click(star('squirtle'))
      await user.click(screen.getByRole('checkbox', { name: 'Solo favoritos' }))

      await user.click(screen.getByRole('checkbox', { name: 'Solo favoritos' }))

      expect(cardNames()).toHaveLength(PAGE_SIZE)
    })
  })

  describe('seleccionar un pokémon', () => {
    it('al hacer click en una tarjeta se abre su detalle', async () => {
      const { user } = await renderApp()

      await user.click(card('charizard'))

      expect(await within(detail()).findByRole('heading', { name: 'charizard' })).toBeInTheDocument()
    })

    it('marca la tarjeta seleccionada, y solo esa', async () => {
      const { user } = await renderApp()

      await user.click(card('charizard'))

      expect(card('charizard')).toHaveClass('is-selected')
      expect(document.querySelectorAll('.card.is-selected')).toHaveLength(1)
    })

    // Selección por id: la evolución marca también su tarjeta en la lista.
    it('pulsar una evolución en el detalle cambia de pokémon y marca su tarjeta', async () => {
      const { user } = await renderApp()
      await user.click(card('charizard'))

      await user.click(await within(detail()).findByRole('button', { name: 'charmander' }))

      expect(await within(detail()).findByRole('heading', { name: 'charmander' })).toBeInTheDocument()
      expect(card('charmander')).toHaveClass('is-selected')
      expect(card('charizard')).not.toHaveClass('is-selected')
    })

    it('el detalle sigue abierto aunque el filtro oculte su tarjeta', async () => {
      const { user } = await renderApp()
      await user.click(card('charizard'))
      await within(detail()).findByRole('heading', { name: 'charizard' })

      await user.type(screen.getByRole('searchbox'), 'pidg')
      await waitFor(() => expect(cardNames()).toHaveLength(3))

      expect(within(detail()).getByRole('heading', { name: 'charizard' })).toBeInTheDocument()
    })
  })

  describe('modo shiny', () => {
    const shinyButton = () => screen.getByRole('button', { name: /shiny/i })
    const imageSources = () => [...document.querySelectorAll('img')].map(img => img.getAttribute('src'))

    it('empieza apagado', async () => {
      await renderApp()

      expect(shinyButton()).toHaveAttribute('aria-pressed', 'false')
      expect(imageSources().some(src => src.includes('/shiny/'))).toBe(false)
    })

    it('al pulsar el botón, todas las tarjetas pasan a shiny', async () => {
      const { user } = await renderApp()

      await user.click(shinyButton())

      expect(shinyButton()).toHaveAttribute('aria-pressed', 'true')
      expect(shinyButton()).toHaveClass('is-active')
      expect(imageSources()).toHaveLength(PAGE_SIZE)
      expect(imageSources().every(src => src.includes('/shiny/'))).toBe(true)
    })

    // El contexto llega a todos: tarjetas, detalle, evoluciones y formas.
    it('también cambia el detalle, las evoluciones y las formas', async () => {
      const { user } = await renderApp()
      await user.click(card('charizard'))
      await within(detail()).findByRole('heading', { name: 'Forms' })

      await user.click(shinyButton())

      const detailSources = [...detail().querySelectorAll('img')].map(img => img.getAttribute('src'))
      // 1 grande + 3 evoluciones + 3 formas
      expect(detailSources).toHaveLength(7)
      expect(detailSources.every(src => src.includes('/shiny/'))).toBe(true)
    })

    it('al pulsar otra vez vuelve a las imágenes normales', async () => {
      const { user } = await renderApp()

      await user.click(shinyButton())
      await user.click(shinyButton())

      expect(shinyButton()).toHaveAttribute('aria-pressed', 'false')
      expect(imageSources().some(src => src.includes('/shiny/'))).toBe(false)
    })
  })

  describe('scroll infinito', () => {
    it('al llegar al final pide la página siguiente y la añade debajo', async () => {
      const { io, fetchMock } = await renderApp()

      io.reachEnd()

      await waitFor(() => expect(cardNames()).toHaveLength(PAGE_SIZE * 2))
      expect(cardNames()[0]).toBe('bulbasaur')
      expect(cardNames()[PAGE_SIZE]).toBe('pokemon-21')
      expect(fetchMock).toHaveBeenCalledWith(urls.list(1), expect.anything())
    })

    it('no pide más cuando ya está todo cargado', async () => {
      const { io, fetchMock } = await renderApp({
        fetchRoutes: { ...routes, [urls.list(0)]: makeListResponse(0, PAGE_SIZE) },
      })

      io.reachEnd()

      expect(io.active).toHaveLength(0)
      expect(fetchMock).toHaveBeenCalledTimes(1)
    })

    it('la selección y los favoritos se conservan al cargar más', async () => {
      const { user, io } = await renderApp()
      await user.click(star('squirtle'))
      await user.click(card('charizard'))

      io.reachEnd()
      await waitFor(() => expect(cardNames()).toHaveLength(PAGE_SIZE * 2))

      expect(star('squirtle')).toHaveTextContent('★')
      expect(card('charizard')).toHaveClass('is-selected')
    })
  })
})
