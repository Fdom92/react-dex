import { useEffect, useRef } from 'react'
import { usePokedex } from '../hooks/usePokedex'
import { PokemonCard } from './PokemonCard'

// Lista con scroll infinito. Este componente no sabe de páginas:
// solo avisa con onLoadMore cuando el usuario llega al final.
export function PokemonInfiniteList({ pokemons, favorites, loading, hasMore, onToggleFavorite, onLoadMore }) {
  // La selección viene del contexto: se la paso a cada tarjeta ya convertida
  // en un booleano (isSelected) y en un callback (onSelect).
  const { selected, selectPokemon } = usePokedex()

  // Ref al "centinela": un div vacío al final de la lista. Cuando entra en
  // pantalla, toca cargar más.
  // useRef(null) + ref={...} en el JSX: React rellena .current al pintar.
  // Al principio buscaba el elemento con getElementsByClassName en el cuerpo del
  // componente y daba undefined: durante el render el DOM todavía no existe.
  // Orden: render -> React pinta y rellena los refs -> efectos.
  const topperScrollRef = useRef(null)

  // CONCEPTO · Efecto para sincronizar con algo externo
  // IntersectionObserver es una API del navegador, vive fuera de React. El efecto
  // es el puente: al montar lo conecto, en el cleanup lo desconecto.
  // Va en un efecto y no en el cuerpo porque necesita el DOM ya pintado.
  useEffect(() => {
    // Si está cargando o no queda nada, ni creo el observador.
    // Sin esto: al arrancar la lista está vacía, el centinela se ve, se pedía la
    // página 1 y se abortaba la 0 (la lista empezaba en el #21).
    if (loading || !hasMore) return

    // root: null = medir contra la ventana, que es quien hace scroll.
    // Probé con el <section> como root y no detectaba nada: el section crece con
    // la lista, así que el centinela siempre estaba "visible" dentro de él.
    const options = {
      root: null,
      rootMargin: '0px',
      threshold: 1.0,
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        // El callback también salta cuando el centinela sale de pantalla y una vez
        // al empezar a observar. Solo me interesa cuando entra.
        if (entry.isIntersecting) {
          onLoadMore()
        }
      })
    }, options)
    const topper = topperScrollRef.current
    observer.observe(topper)

    // Cleanup como función flecha. Puse `return observer.disconnect()` y lo
    // desconectaba en el acto (lo llamaba en vez de pasarlo), igual que me pasó
    // con onClick={onSelect(...)}.
    return () => observer.disconnect()
  // Con [] el callback recordaba el loading del primer render para siempre
  // (closure vieja). Con dependencias, cuando loading cambia se desconecta el
  // observador y se crea otro con los valores actuales. De paso, el nuevo
  // comprueba si el centinela sigue visible y carga otra tanda si queda hueco.
  }, [loading, hasMore, onLoadMore])

  // CONCEPTO · Listas y key
  // map convierte cada pokémon en un <PokemonCard>. La key le dice a React qué
  // elemento es cuál entre un render y el siguiente: al añadir 20 más, las
  // tarjetas que ya había se reconocen por su key y no se vuelven a crear.
  // Tiene que ser estable y única entre hermanos: uso el id, no el índice
  // (el índice cambia si la lista se filtra o reordena).
  //
  // isSelected e isFavorite se calculan aquí, por tarjeta, y son booleanos.
  // Pasando selected o favorites enteros, todas las tarjetas salían marcadas.
  return (
    <section>
      {pokemons && pokemons.length > 0 && (
        <ul className='list'>
          {pokemons.map((pokemon) => (
            <PokemonCard
              key={pokemon.id}
              pokemon={pokemon}
              isSelected={pokemon.id === selected}
              isFavorite={favorites.includes(pokemon.name)}
              onSelect={selectPokemon}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </ul>
      )}
      <div ref={topperScrollRef}></div>
    </section>
  )
}
