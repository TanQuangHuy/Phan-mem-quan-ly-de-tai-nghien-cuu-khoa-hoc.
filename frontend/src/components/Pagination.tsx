import { useEffect, useState } from 'react'

type PaginationProps = {
  page: number
  pageSize: number
  totalItems: number
  onPageChange: (page: number) => void
  onPageSizeChange?: (pageSize: number) => void
}

export function usePagination<T>(items: T[], initialPageSize = 10) {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(initialPageSize)
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))

  useEffect(() => {
    setPage((current) => Math.min(current, totalPages))
  }, [totalPages])

  return {
    page,
    pageSize,
    totalPages,
    paginatedItems: items.slice((page - 1) * pageSize, page * pageSize),
    setPage,
    setPageSize: (nextSize: number) => {
      setPageSize(nextSize)
      setPage(1)
    },
  }
}

export default function Pagination({ page, pageSize, totalItems, onPageChange, onPageSizeChange }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  if (totalItems <= 10) return null
  const firstItem = (page - 1) * pageSize + 1
  const lastItem = Math.min(page * pageSize, totalItems)

  return (
    <div className="pagination-bar" aria-label="Phân trang danh sách">
      <span className="pagination-summary">Hiển thị {firstItem}–{lastItem} / {totalItems}</span>
      {onPageSizeChange && (
        <label className="pagination-size">
          Mỗi trang
          <select value={pageSize} onChange={(event) => onPageSizeChange(Number(event.target.value))}>
            {[10, 20, 50].map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>
      )}
      <div className="pagination-controls">
        <button type="button" className="edit-button" onClick={() => onPageChange(1)} disabled={page === 1} aria-label="Trang đầu">«</button>
        <button type="button" className="edit-button" onClick={() => onPageChange(page - 1)} disabled={page === 1}>Trước</button>
        <span className="pagination-page">Trang {page} / {totalPages}</span>
        <button type="button" className="edit-button" onClick={() => onPageChange(page + 1)} disabled={page === totalPages}>Sau</button>
        <button type="button" className="edit-button" onClick={() => onPageChange(totalPages)} disabled={page === totalPages} aria-label="Trang cuối">»</button>
      </div>
    </div>
  )
}
