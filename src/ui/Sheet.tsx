import { motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { EASE } from '../lib/motion'

/** Modal surface built on <dialog>: focus trap, Escape and inert background come from the platform. */
export const Sheet = ({ label, side = 'right', onClose, children }: { label: string; side?: 'right' | 'top' | 'full'; onClose: () => void; children: React.ReactNode }) => {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    const opener = document.activeElement as HTMLElement | null
    if (!dialog.open) dialog.showModal()
    // React does not write the autofocus attribute that <dialog> looks for, so the field is focused by hand.
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    return () => { dialog.close(); opener?.focus?.({ preventScroll: true }) }
  }, [])
  const hidden = side === 'right' ? { x: '100%' } : side === 'top' ? { y: '-100%' } : { clipPath: 'inset(100% 0 0 0)' }
  const shown = side === 'right' ? { x: 0 } : side === 'top' ? { y: 0 } : { clipPath: 'inset(0% 0 0 0)' }
  return (
    <dialog ref={ref} className={`sheet sheet-${side}`} aria-label={label} data-lenis-prevent
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <motion.div className="sheet-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} onClick={onClose} />
      <motion.div className="sheet-body" initial={hidden} animate={shown} exit={hidden} transition={{ duration: 0.65, ease: EASE }}>
        <button type="button" className="sheet-close" onClick={onClose}>Close</button>
        {children}
      </motion.div>
    </dialog>
  )
}
