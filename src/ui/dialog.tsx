import { useEffect, useRef, type KeyboardEventHandler, type ReactNode } from 'react'
import { X } from 'lucide-react'

export function Dialog({ title, onClose, children, onKeyDown }: {
  title: string; onClose: () => void; children: ReactNode; onKeyDown?: KeyboardEventHandler<HTMLDialogElement>
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => { dialog?.close() }
  }, [])
  return <dialog ref={ref} onKeyDown={onKeyDown} aria-labelledby="dialog-title" onCancel={event => { event.preventDefault(); onClose() }}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <div className="dialog-sheet">
      <div className="dialog-heading">
        <h2 id="dialog-title">{title}</h2>
        <button className="icon-button" aria-label="Pencereyi kapat" onClick={onClose} autoFocus><X size={19}/></button>
      </div>
      {children}
    </div>
  </dialog>
}
