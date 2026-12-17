import { describe, expect, it } from 'vitest'
import { getIdFromUrl, getImageUrl } from './constants'

describe('getIdFromUrl', () => {
  it('saca el id del final de la url', () => {
    expect(getIdFromUrl('https://pokeapi.co/api/v2/pokemon/25/')).toBe(25)
  })

  it('funciona aunque la url no termine en barra', () => {
    expect(getIdFromUrl('https://pokeapi.co/api/v2/pokemon/25')).toBe(25)
  })

  it('devuelve un número, no un texto', () => {
    expect(getIdFromUrl('https://pokeapi.co/api/v2/pokemon-species/6/')).toBe(6)
  })
})

describe('getImageUrl', () => {
  it('devuelve la url del arte normal cuando shiny es false', () => {
    expect(getImageUrl(25, false)).toBe('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png')
  })

  it('incluye /shiny/ en la url cuando shiny es true', () => {
    expect(getImageUrl(25, true)).toBe('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/25.png')
  })

  it('trata shiny sin definir como normal', () => {
    expect(getImageUrl(25)).toBe('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png')
  })

  it('incluye /shiny/ en la url cuando shiny es true', () => {
    expect(getImageUrl(25, true)).toContain('/shiny/')
  })

  it('no incluye /shiny/ cuando shiny es false', () => {
    expect(getImageUrl(25, false)).not.toContain('/shiny/')
  })
  
  it('usa el id en el nombre del archivo', () => {
    expect(getImageUrl(25, false)).toMatch(/\/25\.png$/)
  })
})
