import { describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useLocalStorage } from './useLocalStorage'

// HOOK CON ESTADO
// El hook devuelve [value, setValue], así que result.current es ese array:
//   result.current[0] -> el valor
//   result.current[1] -> la función para cambiarlo
// Llamar al setter cambia estado, por eso va dentro de act().
// jsdom trae un localStorage de verdad (en memoria); setup.js lo vacía
// después de cada test.

const KEY = 'test:clave'

describe('useLocalStorage', () => {
  describe('valor inicial', () => {
    it('usa el valor por defecto si no hay nada guardado', () => {
      const { result } = renderHook(() => useLocalStorage(KEY, ['a']))

      expect(result.current[0]).toEqual(['a'])
    })

    it('usa lo guardado, y no el valor por defecto, si ya había algo', () => {
      localStorage.setItem(KEY, JSON.stringify(['pikachu', 'mew']))

      const { result } = renderHook(() => useLocalStorage(KEY, []))

      expect(result.current[0]).toEqual(['pikachu', 'mew'])
    })

    it('recupera objetos, no solo arrays', () => {
      localStorage.setItem(KEY, JSON.stringify({ shiny: true, page: 3 }))

      const { result } = renderHook(() => useLocalStorage(KEY, {}))

      expect(result.current[0]).toEqual({ shiny: true, page: 3 })
    })
  })

  describe('guardar', () => {
    it('guarda el valor inicial en cuanto se monta', () => {
      renderHook(() => useLocalStorage(KEY, ['a']))

      expect(localStorage.getItem(KEY)).toBe('["a"]')
    })

    it('al cambiar el valor, lo devuelve y lo guarda', () => {
      const { result } = renderHook(() => useLocalStorage(KEY, []))

      act(() => result.current[1](['pikachu']))

      expect(result.current[0]).toEqual(['pikachu'])
      expect(JSON.parse(localStorage.getItem(KEY))).toEqual(['pikachu'])
    })

    it('admite la forma funcional del setter, como useState', () => {
      const { result } = renderHook(() => useLocalStorage(KEY, ['a']))

      act(() => result.current[1](prev => [...prev, 'b']))

      expect(result.current[0]).toEqual(['a', 'b'])
    })

    it('guarda cada cambio, no solo el primero', () => {
      const { result } = renderHook(() => useLocalStorage(KEY, 0))

      act(() => result.current[1](1))
      act(() => result.current[1](2))

      expect(localStorage.getItem(KEY)).toBe('2')
    })
  })

  describe('persistencia', () => {
    // Simula recargar la página: se desmonta el hook y se monta otro nuevo.
    it('un hook nuevo con la misma clave recupera lo que guardó el anterior', () => {
      const first = renderHook(() => useLocalStorage(KEY, []))
      act(() => first.result.current[1](['mew']))
      first.unmount()

      const second = renderHook(() => useLocalStorage(KEY, []))

      expect(second.result.current[0]).toEqual(['mew'])
    })

    it('claves distintas no se pisan', () => {
      const a = renderHook(() => useLocalStorage('test:a', 'uno'))
      const b = renderHook(() => useLocalStorage('test:b', 'dos'))

      act(() => a.result.current[1]('cambiado'))

      expect(a.result.current[0]).toBe('cambiado')
      expect(b.result.current[0]).toBe('dos')
      expect(localStorage.getItem('test:b')).toBe('"dos"')
    })
  })
})
