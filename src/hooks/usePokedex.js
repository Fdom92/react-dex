import { useContext } from 'react'
import { PokedexContext } from '../context/PokedexContext'

// CONCEPTO · Context (pieza 3 de 3: leer)
// useContext devuelve lo que publica el proveedor más cercano por encima.
// Lo envuelvo en un hook propio por dos motivos:
//   - los componentes no tienen que importar el contexto
//   - si falta el proveedor, el error dice qué pasa. Sin el throw salía un
//     "Cannot destructure property 'shiny' of null" que no explicaba nada.
//
// Devuelve un OBJETO: { shiny, toggleShiny, selected, selectPokemon }.
// Hay que desestructurar lo que se necesite. Pasé usePokedex() entero como
// prop shiny y, como un objeto siempre cuenta como true, salía todo en shiny.
//
// Como cualquier hook: una vez, arriba del todo del componente. Lo llamé
// dentro del JSX (en un .map y después de un return temprano) y ESLint lo
// marcó como hook condicional.
export function usePokedex() {
  const context = useContext(PokedexContext)
  if (!context) throw new Error('usePokedex debe usarse dentro de <PokedexProvider>')
  return context
}
