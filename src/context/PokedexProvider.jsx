import { useState } from 'react'
import { PokedexContext } from './PokedexContext'

// CONCEPTO · Context (pieza 2 de 3: el proveedor)
// Componente normal que es el dueño del estado compartido y lo publica.
// Envuelve a la app en main.jsx; todo lo que quede dentro (children) puede leerlo.
//
// En `value` va lo que se publica: los datos y las acciones para cambiarlos,
// igual que lo que devuelven mis hooks.
//
// Va UNA sola vez en toda la app. Puse un segundo <Context> sin value dentro
// de App y rompió todo lo de dentro: cada componente lee del proveedor más
// cercano por encima, y ese publicaba undefined.
//
// Cuando cambia algo del value se repintan todos los que lo leen con
// usePokedex(), estén donde estén. Los intermedios que no lo leen, no.
//
// Contexto, proveedor y hook van en archivos separados porque ESLint
// (react-refresh) pide que un archivo con un componente no exporte otras cosas.
export function PokedexProvider({ children }) {
  const [shiny, setShiny] = useState(false)
  // Id del pokémon seleccionado; null = ninguno.
  // Es el id y no el nombre: tarjetas, evoluciones y formas tienen todas id,
  // y la API lo acepta siempre (con nombres de especie fallaba en 37 casos).
  const [selected, setSelected] = useState(null)

  const toggleShiny = () => setShiny(prev => !prev)
  const selectPokemon = (id) => setSelected(id)

  return (
    <PokedexContext value={{ shiny, toggleShiny, selected, selectPokemon }}>
      {children}
    </PokedexContext>
  )
}
