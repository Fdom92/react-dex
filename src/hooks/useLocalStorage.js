import { useEffect, useState } from 'react'

// Como useState, pero el valor sobrevive a recargar la página.
// Devuelve [value, setValue], igual que useState.
export function useLocalStorage(key, initialValue) {
  // Le paso una función a useState: solo se ejecuta en el primer render,
  // así no leo localStorage en cada uno.
  // localStorage solo guarda strings: JSON.parse al leer, JSON.stringify al guardar.
  // CONCEPTO · Inicialización perezosa
  // useState(valor) evalúa `valor` en todos los renders aunque solo lo use en
  // el primero. useState(() => ...) recibe una función y React la llama una
  // sola vez, al montar.
  const [value, setValue] = useState(() => {
    const data = localStorage.getItem(key)
    if (data) {
      return JSON.parse(data)
    }
    return initialValue
  })

  // Cada vez que cambia el valor, lo guardo.
  // Nota: al añadir este useEffect con la app abierta salió "change in the order
  // of Hooks". Era el hot reload de Vite, no un bug: recargando la página se va.
  // CONCEPTO · Efecto para sincronizar con algo externo
  // localStorage vive fuera de React. El estado es la fuente de verdad y el
  // efecto mantiene localStorage al día: cambia value -> render -> efecto -> guarda.
  // No necesita cleanup: no deja nada abierto (ni listener, ni timer, ni petición).
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue]
}
