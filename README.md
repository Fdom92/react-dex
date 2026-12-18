# react-dex

A Pokédex built with React 19 on top of [PokeAPI](https://pokeapi.co/).
I built it to learn React after 8+ years of Angular. The UI is in Spanish.

**Live demo:** https://fdom92.github.io/react-dex/

## What it does

- Infinite list of Pokémon, loaded page by page as you scroll (`IntersectionObserver`)
- Search by name (debounced) and filter by type
- Detail view with stats, alternative forms and evolution chain
- Favourites saved in `localStorage`, plus a shiny toggle

## Technical notes

- **No stale responses:** `useFetch` cancels the previous request with `AbortController`
  when the URL changes, so a slow response can never overwrite a newer one.
- **Derived loading state:** `loading` is computed by comparing the requested URL with the
  URL of the stored result, instead of keeping a separate `useState` in sync.
- **React Compiler** handles memoization, so there is no hand-written `useMemo`/`useCallback`.
- **Custom hooks** keep data fetching and browser APIs out of the components
  (`useFetch`, `useDebounce`, `useLocalStorage`, `useInfinitePokemonList`, `useEvolution`, ...).

## Testing

Vitest + Testing Library, around 200 tests, with `fetch` stubbed by fixtures.
Queries go through roles and labels (`getByRole`), and interactions through `userEvent`.

```bash
npm ci
npm run test:run
```

## Run locally

```bash
npm ci
npm run dev
```

## Status

Started from a guided learning exercise: styles and the initial `App` wiring were provided,
and I implemented the hooks and components. Next steps: TypeScript migration, URL state,
error boundaries and accessibility work.
