import { useEffect, useState } from 'react'

// Devuelve value, pero con retraso: solo se actualiza cuando pasan `delay` ms
// sin que cambie. Lo uso para no filtrar en cada tecla.
export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value)

  // CONCEPTO · Cleanup
  // Lo que devuelve el efecto es una función que React ejecuta antes de volver
  // a lanzar el efecto y al desmontar. Deshace lo que el efecto empezó.
  // Aquí el efecto abre un temporizador y el cleanup lo cancela.
  useEffect(() => {
    // Cada tecla cambia value -> React ejecuta el cleanup (cancela el temporizador
    // anterior) -> se lanza uno nuevo. Solo llega a dispararse el último.
    // El setState va dentro del callback del setTimeout, no directo en el efecto:
    // por eso ESLint no se queja.
    const timeout = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timeout)
  }, [value, delay])

  return debouncedValue
}
