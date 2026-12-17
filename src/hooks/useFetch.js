import { useEffect, useState } from 'react'

// Hook genérico para pedir datos: le paso una url y me devuelve { data, loading, error }.
// Lo usan usePokemon, usePokemonSpecie, useEvolution y usePokemonsByType.
//
// CONCEPTO · Custom hook
// Es una función normal que empieza por "use" y llama a otros hooks.
// Reutiliza la LÓGICA, no el estado: cada llamada tiene su propia copia.
// usePokemon y usePokemonsByType me llaman a la vez y no se pisan los datos.
// El estado pertenece al componente que hay arriba del todo (App): cuando
// hago setResult aquí, quien se repinta es App.
export function useFetch(url) {
  // Un solo estado. Junto al resultado guardo la url a la que pertenece:
  // así luego sé si lo guardado es de la url actual o de una anterior.
  const [result, setResult] = useState({ url: null, data: null, error: null })

  // CONCEPTO · useEffect y dependencias
  // El efecto se ejecuta DESPUÉS de pintar, no durante el render.
  // Tras cada render React compara [url] con el del render anterior:
  //   - igual     -> no hace nada
  //   - distinto  -> ejecuta el cleanup del efecto viejo y lanza el nuevo
  // Con [] solo correría al montar; sin array, después de cada render.
  // Regla: en el array va todo lo que el efecto lee del render (aquí, url).
  useEffect(() => {
    // Con url null no pido nada. Así los hooks que me usan pueden "apagarme"
    // (ej: ningún pokémon seleccionado). El hook se llama siempre;
    // lo condicional es el argumento, nunca la llamada.
    if (!url) return

    // Para cancelar la petición si la url cambia antes de que responda.
    // Sin esto, con clicks rápidos en varios pokémon, una respuesta vieja
    // llegaba tarde y pisaba a la buena (race condition).
    const controller = new AbortController()

    fetch(url, { signal: controller.signal })
      // fetch no falla con un 404: hay que mirar res.ok y lanzar el error a mano
      // para que salte al catch. Y con llaves hace falta el return:
      // sin él, el siguiente then recibía undefined (me pasó).
      .then((res) => {
        if (!res.ok) throw new Error(`Error ${res.status}`)
        return res.json()
      })
      .then((data) => setResult({ url, data, error: null }))
      // Al abortar, fetch lanza un AbortError. No es un fallo real (lo cancelé yo),
      // así que lo ignoro. Si no, en desarrollo salía un error rojo un instante
      // por el doble montaje de StrictMode.
      .catch((error) => {
        if (error.name === 'AbortError') return
        setResult({ url, data: null, error })
      })

    // Cleanup: React lo ejecuta antes de relanzar el efecto (cuando cambia la url)
    // y al desmontar. Mismo patrón que el removeEventListener del mouse follower.
    return () => controller.abort()
  }, [url])

  // Estado derivado: no hay useState para loading, lo calculo comparando urls.
  // Antes tenía setLoading(true) dentro del efecto y ESLint se quejaba
  // (set-state-in-effect).
  // Si lo guardado no es de la url actual no lo devuelvo: así, al volver a
  // url null, no se quedan datos viejos (era el bug del filtro por tipo).
  const isCurrent = result.url === url
  const loading = Boolean(url) && !isCurrent

  return {
    data: isCurrent ? result.data : null,
    error: isCurrent ? result.error : null,
    loading
  }
}
