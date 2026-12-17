import { Fragment } from 'react'
import { useEvolution } from '../hooks/useEvolution'
import { usePokedex } from '../hooks/usePokedex'
import { PokemonImage } from './PokemonImage'

export function EvolutionDetail({ pokemon }) {
  const { shiny, selectPokemon } = usePokedex()
  const { evolutions, forms, loading, error } = useEvolution(pokemon)

  if (loading) return <p className='status'>Cargando...</p>
  if (error) return <p className='status is-error'>{error.message}</p>

  return (
    <>
      <ul className='detail-evolutions'>
        {evolutions.map((ev, index) => (
          <Fragment key={ev.id}>
            {index > 0 && (
              <li className='detail-evolutions-arrow' aria-hidden='true'>
                <span>→</span>
                {ev.label && <small>{ev.label}</small>}
              </li>
            )}
            <li>
              <button
                className={`detail-evolutions-button ${ev.id === pokemon.id ? 'is-current' : ''}`}
                aria-current={ev.id === pokemon.id ? 'true' : undefined}
                onClick={() => selectPokemon(ev.id)}
              >
                <PokemonImage key={`${ev.id}-${shiny}`} id={ev.id} shiny={shiny} alt='' />
                {ev.name}
              </button>
            </li>
          </Fragment>
        ))}
      </ul>

      {forms.length > 0 && (
        <>
          <h3 className='detail-forms-title'>Forms</h3>
          <ul className='detail-evolutions detail-forms'>
            {forms.map((form) => (
              <li key={form.id}>
                <button
                  className='detail-evolutions-button'
                  aria-label={form.name}
                  onClick={() => selectPokemon(form.id)}
                >
                  <PokemonImage key={`${form.id}-${shiny}`} id={form.id} shiny={shiny} alt='' />
                  {form.label}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}
