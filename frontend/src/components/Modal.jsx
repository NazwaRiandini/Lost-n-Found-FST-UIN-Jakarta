import { useEffect, useRef } from 'react'

export default function Modal({ onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
  }, [])
  return (
    <dialog ref={ref} onClose={onClose} onClick={e => e.target === ref.current && onClose()}>
      <div className="dc">{children}</div>
    </dialog>
  )
}
