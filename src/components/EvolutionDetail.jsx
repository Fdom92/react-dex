import { Fragment } from 'react'
import { useEvolution } from '../hooks/useEvolution'
import { usePokedex } from '../hooks/usePokedex'
import { PokemonImage } from './PokemonImage'

// Cadena de evoluciones y formas alternativas, dentro del detalle.
// Llama él mismo al hook: así no hay que bajar los datos por props.
export function EvolutionDetail({ pokemon }) {
  const { shiny, selectPokemon } = usePokedex()
  const { evolutions, forms, loading, error } = useEvolution(pokemon)

  if (loading) return <p className='status'>Cargando...</p>
  if (error) return <p className='status is-error'>{error.message}</p>

  // CONCEPTO · Fragment
  // Cada vuelta del map tiene que devolver un solo elemento. Fragment agrupa
  // varios sin añadir nada al DOM (un <div> aquí rompería el <ul>).
  // En las evoluciones cada vuelta pinta dos <li> (flecha + pokémon): la key
  // va en el Fragment, y la forma corta <> no admite key.
  // El <> de fuera sí puede ser corto: agrupa las dos secciones y no lleva key.
  //
  // CONCEPTO · && para pintar o no
  // `condición && <algo />` pinta lo de la derecha solo si la izquierda es true.
  // Si es false, React no pinta nada. Cuidado si la izquierda puede ser 0:
  // React pintaría el 0. Por eso forms.length > 0 y no forms.length a secas.
  // La flecha solo sale a partir del segundo (index > 0).
  //
  // Dos key distintas en las formas, cada una para lo suyo:
  //   - la del <li> identifica el elemento de la lista (la puse en PokemonImage
  //     y React avisó de que faltaba)
  //   - la de PokemonImage reinicia su contador de fallos al cambiar shiny
  //
  // Evoluciones y formas son <button> dentro del <li>, no <li onClick>:
  // un botón recibe foco con Tab y se activa con Enter o espacio; un <li> no.
  // La imagen lleva alt='' porque el nombre ya está escrito al lado (si no,
  // un lector de pantalla lo diría dos veces). En las formas el texto visible
  // es el corto, así que aria-label da el nombre completo.
  // is-current marca la evolución que es el pokémon del panel. Comparo con
  // pokemon.id (el que está cargado), no con selected.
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
