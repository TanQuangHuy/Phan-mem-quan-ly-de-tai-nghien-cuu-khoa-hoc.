import { useEffect, useRef, useState } from 'react'

type PromptOptions = {
  title: string
  message: string
  initialValue?: string
  placeholder?: string
  confirmLabel?: string
}

type ConfirmOptions = {
  title: string
  message: string
  confirmLabel?: string
  danger?: boolean
}

type PendingDialog =
  | { kind: 'prompt'; options: PromptOptions }
  | { kind: 'confirm'; options: ConfirmOptions }

export function useActionDialog() {
  const [pending, setPending] = useState<PendingDialog | null>(null)
  const resolveRef = useRef<((value: string | null | boolean) => void) | null>(null)

  function prompt(options: PromptOptions): Promise<string | null> {
    return new Promise((resolve) => {
      resolveRef.current = (value) => resolve(typeof value === 'string' ? value : null)
      setPending({ kind: 'prompt', options })
    })
  }

  function confirm(options: ConfirmOptions): Promise<boolean> {
    return new Promise((resolve) => {
      resolveRef.current = (value) => resolve(value === true)
      setPending({ kind: 'confirm', options })
    })
  }

  function finish(value: string | null | boolean) {
    resolveRef.current?.(value)
    resolveRef.current = null
    setPending(null)
  }

  const dialog = pending ? (
    <ActionDialog
      pending={pending}
      onCancel={() => finish(pending.kind === 'prompt' ? null : false)}
      onSubmit={(value) => finish(pending.kind === 'prompt' ? value : true)}
    />
  ) : null

  return { prompt, confirm, dialog }
}

function ActionDialog({
  pending,
  onCancel,
  onSubmit,
}: {
  pending: PendingDialog
  onCancel: () => void
  onSubmit: (value: string) => void
}) {
  const [value, setValue] = useState(pending.kind === 'prompt' ? pending.options.initialValue ?? '' : '')
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const title = pending.options.title
  const message = pending.options.message

  useEffect(() => {
    if (pending.kind === 'prompt') inputRef.current?.focus()
  }, [pending.kind])

  return (
    <div className="action-dialog-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onCancel()
    }}>
      <form
        className="action-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="action-dialog-title"
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit(value)
        }}
      >
        <div className="action-dialog-heading">
          <span className={`action-dialog-icon ${pending.kind === 'confirm' && pending.options.danger ? 'danger' : ''}`} aria-hidden="true">
            {pending.kind === 'confirm' && pending.options.danger ? '!' : pending.kind === 'confirm' ? '?' : '✎'}
          </span>
          <div>
            <h2 id="action-dialog-title">{title}</h2>
            <p>{message}</p>
          </div>
        </div>
        {pending.kind === 'prompt' && (
          <textarea
            ref={inputRef}
            className="action-dialog-input"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder={pending.options.placeholder ?? 'Nhập nội dung...'}
            rows={4}
          />
        )}
        <div className="action-dialog-actions">
          <button type="button" className="cancel-button" onClick={onCancel}>Hủy</button>
          <button
            type="submit"
            className={pending.kind === 'confirm' && pending.options.danger ? 'danger-action-button' : 'add-button'}
          >
            {pending.options.confirmLabel ?? (pending.kind === 'prompt' ? 'Xác nhận' : 'Tiếp tục')}
          </button>
        </div>
      </form>
    </div>
  )
}
