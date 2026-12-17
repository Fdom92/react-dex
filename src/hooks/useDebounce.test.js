import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useDebounce } from './useDebounce'

// HOOK CON TEMPORIZADOR
// renderHook -> ejecuta un hook sin tener que escribir un componente.
//               result.current es lo que el hook devuelve en este momento.
//               rerender(props) lo vuelve a ejecutar con otros argumentos.
// vi.useFakeTimers -> el reloj lo controla el test: no se espera de verdad.
// vi.advanceTimersByTime(ms) -> adelanta el reloj. Va dentro de act() porque
//               al dispararse el temporizador el hook cambia su estado.

function renderDebounce(value, delay) {
  return renderHook((props) => useDebounce(props.value, props.delay), {
    initialProps: { value, delay },
  })
}

describe('useDebounce', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  it('devuelve el valor inicial sin esperar', () => {
    const { result } = renderDebounce('pika', 300)

    expect(result.current).toBe('pika')
  })

  it('no cambia hasta que pasa el retraso', () => {
    const { result, rerender } = renderDebounce('pika', 300)

    rerender({ value: 'pikachu', delay: 300 })
    act(() => vi.advanceTimersByTime(299))

    expect(result.current).toBe('pika')
  })

  it('cambia cuando se cumple el retraso', () => {
    const { result, rerender } = renderDebounce('pika', 300)

    rerender({ value: 'pikachu', delay: 300 })
    act(() => vi.advanceTimersByTime(300))

    expect(result.current).toBe('pikachu')
  })

  // El motivo de existir del hook: mientras se teclea, cada cambio cancela
  // el temporizador anterior. Solo cuenta el último.
  it('si el valor cambia antes de tiempo, el retraso vuelve a empezar', () => {
    const { result, rerender } = renderDebounce('p', 300)

    rerender({ value: 'pi', delay: 300 })
    act(() => vi.advanceTimersByTime(200))
    rerender({ value: 'pik', delay: 300 })
    act(() => vi.advanceTimersByTime(200))

    // han pasado 400 ms desde 'pi', pero solo 200 desde 'pik'
    expect(result.current).toBe('p')

    act(() => vi.advanceTimersByTime(100))

    expect(result.current).toBe('pik')
  })

  it('nunca devuelve los valores intermedios', () => {
    const { result, rerender } = renderDebounce('', 300)
    const seen = []

    for (const value of ['c', 'ch', 'cha', 'char']) {
      rerender({ value, delay: 300 })
      act(() => vi.advanceTimersByTime(100))
      seen.push(result.current)
    }
    act(() => vi.advanceTimersByTime(300))

    expect(seen).toEqual(['', '', '', ''])
    expect(result.current).toBe('char')
  })

  it('usa 300 ms si no se indica retraso', () => {
    const { result, rerender } = renderHook((props) => useDebounce(props.value), {
      initialProps: { value: 'a' },
    })

    rerender({ value: 'b' })
    act(() => vi.advanceTimersByTime(299))
    expect(result.current).toBe('a')

    act(() => vi.advanceTimersByTime(1))
    expect(result.current).toBe('b')
  })

  it('respeta un retraso distinto', () => {
    const { result, rerender } = renderDebounce('a', 1000)

    rerender({ value: 'b', delay: 1000 })
    act(() => vi.advanceTimersByTime(999))
    expect(result.current).toBe('a')

    act(() => vi.advanceTimersByTime(1))
    expect(result.current).toBe('b')
  })

  // El cleanup del efecto: sin clearTimeout quedaría un temporizador vivo
  // intentando cambiar el estado de un componente que ya no existe.
  it('cancela el temporizador pendiente al desmontar', () => {
    const { rerender, unmount } = renderDebounce('a', 300)
    rerender({ value: 'b', delay: 300 })

    unmount()

    expect(vi.getTimerCount()).toBe(0)
  })
})
