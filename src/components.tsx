import { useEffect, useRef, useState, useLayoutEffect, type ReactNode } from 'react'
import { copy as c } from './copy'
import type { Photo } from './state/session'
export function Modal({
  title,
  cancel,
  children,
}: {
  title: string
  cancel: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        cancel()
      }}
    >
      <h2>{title}</h2>
      {children}
    </dialog>
  )
}
export function Confirm({
  title,
  ok,
  cancel,
  label = c.yes,
}: {
  title: string
  ok: () => void
  cancel: () => void
  label?: string
}) {
  return (
    <Modal title={title} cancel={cancel}>
      <div className="row">
        <button onClick={cancel}>{c.no}</button>
        <button className="dark" onClick={ok}>
          {label}
        </button>
      </div>
    </Modal>
  )
}
export function Thumbnail({ photo }: { photo: Photo }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    el.width = 360
    el.height = (360 * photo.height) / photo.width
    el.getContext('2d')!.drawImage(photo, 0, 0, el.width, el.height)
  }, [photo])
  return <canvas aria-hidden="true" ref={ref} style={{ display: 'block', width: '100%' }} />
}
export function InApp({ force = false }: { force?: boolean }) {
  const [status, setStatus] = useState<'copy' | 'copied' | 'manual'>('copy')
  if (!force && !/FBAN|FBAV|FB_IAB|Instagram|Messenger|FB4A|FBIOS/i.test(navigator.userAgent))
    return null
  async function copy() {
    try {
      await navigator.clipboard.writeText(location.href)
      setStatus('copied')
    } catch {
      setStatus('manual')
    }
  }
  return (
    <section className="notice">
      {!force && <p>{c.inApp}</p>}
      {status === 'manual' ? (
        <input
          aria-label={c.manual}
          readOnly
          value={location.href}
          onFocus={(e) => e.target.select()}
        />
      ) : (
        <button className="dark" onClick={copy}>
          {c[status]}
        </button>
      )}
    </section>
  )
}
