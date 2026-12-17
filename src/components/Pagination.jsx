// Ya no se usa (ahora hay scroll infinito). Queda como referencia.
// Este componente no pide datos: recibe todo por props.
// page empieza en 0 pero se muestra desde 1. La última página es totalPages - 1;
// con >= el botón también queda desactivado mientras totalPages es 0.
export function Pagination({ page, totalPages, onChange }) {

  return <nav className='pagination'>
    <button disabled={page === 0} onClick={() => onChange(page-1)}>← Anterior</button>
    <span>Página {page + 1} de {totalPages}</span>
    <button disabled={page >= totalPages - 1} onClick={() => onChange(page+1)}>Siguiente →</button>
  </nav>
}
