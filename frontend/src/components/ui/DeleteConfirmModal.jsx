import { useEffect } from 'react'
import { AlertTriangle, Trash2, X } from 'lucide-react'

export function DeleteConfirmModal({
  title = 'Delete item?',
  itemLabel,
  description,
  onConfirm,
  onClose,
}) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#0B101C] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 text-rose-400">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <h2
              id="confirm-delete-title"
              className="text-base font-semibold text-white"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close confirmation dialog"
            className="rounded-md p-1 text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-400">
          {description || (
            <>
              Are you sure you want to remove{' '}
              <strong className="text-white">{itemLabel}</strong> from local
              browser storage? This action cannot be undone unless you reset
              sample data.
            </>
          )}
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-white/[0.12] bg-[#080C15] px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-4 py-2 text-xs font-medium text-white hover:bg-rose-500 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Confirm Delete</span>
          </button>
        </div>
      </div>
    </div>
  )
}
