import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { getImageUrl } from '../constants'
import { PokemonImage } from './PokemonImage'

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

    it('conserva el nombre accesible del pokémon', () => {
      render(<PokemonImage id={10264} shiny={false} alt='koraidon-limited-build' />)

      fireEvent.error(screen.getByRole('img'))

      expect(screen.getByRole('img')).toHaveAccessibleName('koraidon-limited-build')
    })
  })

  describe('reinicio con key', () => {
    it('con otra key vuelve a intentar la imagen desde el principio', () => {
      const { rerender } = render(<PokemonImage key='10264-false' id={10264} shiny={false} alt='sin imagen' />)
      fireEvent.error(screen.getByRole('img'))
      expect(screen.getByRole('img')).toHaveTextContent('?')

      rerender(<PokemonImage key='25-false' id={25} shiny={false} alt='pikachu' />)

      expect(screen.getByRole('img', { name: 'pikachu' })).toHaveAttribute('src', getImageUrl(25, false))
    })

    it('sin cambiar la key, el fallo anterior se arrastra al siguiente pokémon', () => {
      const { rerender } = render(<PokemonImage id={10264} shiny={false} alt='sin imagen' />)
      fireEvent.error(screen.getByRole('img'))

      rerender(<PokemonImage id={25} shiny={false} alt='pikachu' />)

      expect(screen.getByRole('img', { name: 'pikachu' })).toHaveTextContent('?')
    })
  })
})
