export function Pagination({ page, totalPages, onChange }) {

  return <nav className='pagination'>
    <button disabled={page === 0} onClick={() => onChange(page-1)}>← Anterior</button>
    <span>Página {page + 1} de {totalPages}</span>
    <button disabled={page >= totalPages - 1} onClick={() => onChange(page+1)}>Siguiente →</button>
  </nav>
}
