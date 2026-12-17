import { useState } from 'react'
import { PokedexContext } from './PokedexContext'

export function PokedexProvider({ children }) {
  const [shiny, setShiny] = useState(false)
  const [selected, setSelected] = useState(null)

  const toggleShiny = () => setShiny(prev => !prev)
  const selectPokemon = (id) => setSelected(id)

  return (
    <PokedexContext value={{ shiny, toggleShiny, selected, selectPokemon }}>
      {children}
    </PokedexContext>
  )
}
