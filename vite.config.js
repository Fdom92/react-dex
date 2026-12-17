import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
// defineConfig de vitest/config es el mismo de Vite, pero admite la clave `test`.
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // CONCEPTO · React Compiler
    // Memoriza por mí componentes y valores: si las props de un hijo no cambian,
    // evita volver a ejecutarlo. Por eso en este proyecto no escribo useMemo ni
    // useCallback a mano. En un proyecto sin compiler sí harían falta.
    babel({ presets: [reactCompilerPreset()] })
  ],
  // Vitest reutiliza esta misma configuración (plugins incluidos), así que
  // entiende JSX sin nada más.
  test: {
    // jsdom simula un navegador dentro de Node: document, window, localStorage...
    // Sin él no se puede pintar un componente en un test.
    environment: 'jsdom',
    // Se ejecuta antes de cada archivo de test.
    setupFiles: './src/test/setup.js',
    // Los tests viven junto al archivo que prueban: Algo.jsx -> Algo.test.jsx
    include: ['src/**/*.test.{js,jsx}'],
    // Informe de cobertura: qué líneas del código se ejecutan en algún test.
    // Se lanza con `npm run test:coverage`.
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{js,jsx}'],
      exclude: [
        'src/**/*.test.{js,jsx}',
        // ayudas y datos de los propios tests
        'src/test/**',
        // punto de entrada: solo monta la app
        'src/main.jsx',
        // ya no se usan en la app; quedan como referencia
        'src/components/PokemonList.jsx',
        'src/components/Pagination.jsx',
        'src/hooks/usePokemonList.js',
      ],
    },
  },
})
