import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { getImageUrl } from '../constants'
import { PokemonImage } from './PokemonImage'

// IMAGEN CON RESERVAS
// jsdom no descarga imágenes, así que nunca falla ni carga ninguna.
// fireEvent.error(img) lanza a mano el evento que el navegador dispararía
// con un 404: es la forma de simular "esta imagen no existe".
//
// (userEvent simula lo que hace una persona: teclear, hacer click.
//  fireEvent lanza un evento suelto; sirve para lo que no hace una persona,
//  como que falle una imagen.)

describe('PokemonImage', () => {
  describe('cuando la imagen carga', () => {
    it('pinta el arte normal', () => {
      render(<PokemonImage id={25} shiny={false} alt='pikachu' />)

      expect(screen.getByRole('img', { name: 'pikachu' })).toHaveAttribute('src', getImageUrl(25, false))
    })

    it('pinta el arte shiny cuando shiny es true', () => {
      render(<PokemonImage id={25} shiny alt='pikachu' />)

      expect(screen.getByRole('img', { name: 'pikachu' })).toHaveAttribute('src', getImageUrl(25, true))
    })
  })

  describe('reservas con shiny activado', () => {
    it('si falla la shiny, prueba la normal', () => {
      render(<PokemonImage id={25} shiny alt='pikachu' />)

      fireEvent.error(screen.getByRole('img'))

      expect(screen.getByRole('img')).toHaveAttribute('src', getImageUrl(25, false))
    })

    it('si falla también la normal, pinta el hueco con "?"', () => {
      render(<PokemonImage id={10264} shiny alt='koraidon-limited-build' />)

      fireEvent.error(screen.getByRole('img'))
      fireEvent.error(screen.getByRole('img'))

      const placeholder = screen.getByRole('img', { name: 'koraidon-limited-build' })
      expect(placeholder).toHaveTextContent('?')
      expect(placeholder.tagName).toBe('DIV')
    })
  })

  describe('reservas con shiny apagado', () => {
    // El bug: la lista repetía la url normal, el src no cambiaba y el
    // navegador no volvía a intentarlo. Se quedaba el icono roto.
    it('si falla la normal, pasa directo al hueco', () => {
      render(<PokemonImage id={10264} shiny={false} alt='koraidon-limited-build' />)

      fireEvent.error(screen.getByRole('img'))

      expect(screen.getByRole('img', { name: 'koraidon-limited-build' })).toHaveTextContent('?')
    })
  })

  describe('el hueco', () => {
    it('no deja ningún <img> roto en pantalla', () => {
      const { container } = render(<PokemonImage id={10264} shiny={false} alt='sin imagen' />)

      fireEvent.error(screen.getByRole('img'))

      expect(container.querySelector('img')).toBeNull()
    })

    // Para un lector de pantalla sigue siendo "la imagen de X".
    it('conserva el nombre accesible del pokémon', () => {
      render(<PokemonImage id={10264} shiny={false} alt='koraidon-limited-build' />)

      fireEvent.error(screen.getByRole('img'))

      expect(screen.getByRole('img')).toHaveAccessibleName('koraidon-limited-build')
    })
  })

  describe('reinicio con key', () => {
    // Quien usa el componente pone key={`${id}-${shiny}`}. Al cambiar la key
    // React crea un componente nuevo, con el contador de fallos a cero.
    it('con otra key vuelve a intentar la imagen desde el principio', () => {
      const { rerender } = render(<PokemonImage key='10264-false' id={10264} shiny={false} alt='sin imagen' />)
      fireEvent.error(screen.getByRole('img'))
      expect(screen.getByRole('img')).toHaveTextContent('?')

      rerender(<PokemonImage key='25-false' id={25} shiny={false} alt='pikachu' />)

      expect(screen.getByRole('img', { name: 'pikachu' })).toHaveAttribute('src', getImageUrl(25, false))
    })

    // Lo que pasaba antes de poner la key: el contador se quedaba pegado y
    // el siguiente pokémon salía con el hueco sin haberlo intentado.
    // Este test documenta POR QUÉ hace falta la key.
    it('sin cambiar la key, el fallo anterior se arrastra al siguiente pokémon', () => {
      const { rerender } = render(<PokemonImage id={10264} shiny={false} alt='sin imagen' />)
      fireEvent.error(screen.getByRole('img'))

      rerender(<PokemonImage id={25} shiny={false} alt='pikachu' />)

      expect(screen.getByRole('img', { name: 'pikachu' })).toHaveTextContent('?')
    })
  })
})
