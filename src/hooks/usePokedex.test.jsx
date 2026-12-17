import { describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { PokedexProvider } from '../context/PokedexProvider'
import { usePokedex } from './usePokedex'

// CONTEXTO
// Un hook que lee un contexto necesita un proveedor por encima.
// renderHook admite `wrapper`: un componente que envuelve al hook.
// Aquí se prueban juntos el proveedor (el estado) y el hook (la lectura).

function renderPokedex() {
  return renderHook(() => usePokedex(), { wrapper: PokedexProvider })
}

describe('usePokedex', () => {
  describe('sin proveedor', () => {
    it('lanza un error que explica qué falta', () => {
      // React escribe el error en consola además de lanzarlo; se silencia
      // para que no ensucie la salida de los tests.
      vi.spyOn(console, 'error').mockImplementation(() => {})

      expect(() => renderHook(() => usePokedex())).toThrow(
        'usePokedex debe usarse dentro de <PokedexProvider>',
      )
    })
  })

  describe('con proveedor', () => {
    it('empieza sin shiny y sin pokémon seleccionado', () => {
      const { result } = renderPokedex()

      expect(result.current.shiny).toBe(false)
      expect(result.current.selected).toBeNull()
    })

    it('publica los datos y las acciones para cambiarlos', () => {
      const { result } = renderPokedex()

      expect(Object.keys(result.current).sort()).toEqual(
        ['selectPokemon', 'selected', 'shiny', 'toggleShiny'],
      )
    })

    it('toggleShiny enciende el modo shiny', () => {
      const { result } = renderPokedex()

      act(() => result.current.toggleShiny())

      expect(result.current.shiny).toBe(true)
    })

    it('toggleShiny lo vuelve a apagar', () => {
      const { result } = renderPokedex()

      act(() => result.current.toggleShiny())
      act(() => result.current.toggleShiny())

      expect(result.current.shiny).toBe(false)
    })

    it('selectPokemon guarda el id seleccionado', () => {
      const { result } = renderPokedex()

      act(() => result.current.selectPokemon(25))

      expect(result.current.selected).toBe(25)
    })

    it('seleccionar otro sustituye al anterior', () => {
      const { result } = renderPokedex()

      act(() => result.current.selectPokemon(25))
      act(() => result.current.selectPokemon(6))

      expect(result.current.selected).toBe(6)
    })

    it('cambiar shiny no toca la selección, ni al revés', () => {
      const { result } = renderPokedex()

      act(() => result.current.selectPokemon(25))
      act(() => result.current.toggleShiny())

      expect(result.current.selected).toBe(25)
      expect(result.current.shiny).toBe(true)
    })
  })
})
