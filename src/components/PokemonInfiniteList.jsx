import { useEffect, useRef } from 'react'
import { usePokedex } from '../hooks/usePokedex'
import { PokemonCard } from './PokemonCard'

export function PokemonInfiniteList({ pokemons, favorites, loading, hasMore, onToggleFavorite, onLoadMore }) {
  const { selected, selectPokemon } = usePokedex()

  const topperScrollRef = useRef(null)

  useEffect(() => {
    if (loading || !hasMore) return

    const options = {
      root: null,
      rootMargin: '0px',
      threshold: 1.0,
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          onLoadMore()
        }
      })
    }, options)
    const topper = topperScrollRef.current
    observer.observe(topper)

    return () => observer.disconnect()
  }, [loading, hasMore, onLoadMore])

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
