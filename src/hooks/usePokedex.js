import { useContext } from 'react'
import { PokedexContext } from '../context/PokedexContext'

export function usePokedex() {
  const context = useContext(PokedexContext)
  if (!context) throw new Error('usePokedex debe usarse dentro de <PokedexProvider>')
  return context
}
