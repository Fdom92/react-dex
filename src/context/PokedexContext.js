import { createContext } from 'react'

// CONCEPTO · Context (pieza 1 de 3: el canal)
// Un contexto es un canal por el que un componente de arriba publica un valor
// y cualquier descendiente lo lee directamente, sin pasar por los de en medio.
// Lo monté porque `shiny` bajaba por props a través de PokemonInfiniteList,
// que no lo usaba para nada: solo lo reenviaba (prop drilling). Un día se me
// olvidó reenviarlo y las tarjetas dejaron de cambiar, sin ningún error.
//
// Aquí solo se crea el canal, una vez y fuera de cualquier componente.
// El null es lo que recibe quien lea sin tener un proveedor por encima.
//
// Empezó llamándose ShinyContext. Al meter también el pokémon seleccionado
// el nombre se quedó corto: ahora es el estado compartido de la pokédex.
export const PokedexContext = createContext(null)
