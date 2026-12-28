import { appleTouch } from '../Install'
import { useRef, useState, useEffect, useLayoutEffect, type ReactNode } from 'react'
import { copy as c } from '../copy'
import { Bar } from './Welcome'
import { Confirm, Modal } from '../components'
import { list, remove, sheet, fullSize, type Item } from '../storage'
import { feed } from '../camera/audio'
import { stamp } from '../canvas/render'
import s from './Studio.module.css'
export function Picture({
  file,
  alt,
  sound = false,
}: {
  file: Blob
  alt: string
  sound?: boolean
}) {
  const ref = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const img = ref.current!
    const src = URL.createObjectURL(file)
    const reader = new FileReader()
    img.onerror = () => {
      img.onerror = null
      reader.onload = () => {
        if (typeof reader.result === 'string') img.src = reader.result
      }
      reader.readAsDataURL(file)
    }
    img.src = src
    return () => {
      img.onerror = null
      reader.abort()
      URL.revokeObjectURL(src)
    }
  }, [file])
  return (
    <img
      className={s.print}
      alt={alt}
      ref={ref}
      onLoad={(e) => {
        e.currentTarget.dataset.ready = 'true'
        if (sound) feed()
      }}
    />
  )
}
function Proof({ preview }: { preview: HTMLCanvasElement }) {
  const slot = useRef<HTMLDivElement>(null)
  // Reuse the already painted canvas until the full PNG is visible.
  useLayoutEffect(() => {
    const holder = slot.current!
    holder.append(preview)
    return () => preview.remove()
  }, [preview])
  return <div className={s.proof} aria-hidden="true" ref={slot} />
}
function SaveBar({ item, children }: { item: Item; children: ReactNode }) {
  const ios = appleTouch()
  const [hold, setHold] = useState<File | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(false)
  const mounted = useRef(false)
  const urls = useRef(new Map<number, string>())
  useEffect(() => {
    mounted.current = true
    const handles = urls.current
    return () => {
      mounted.current = false
      handles.forEach((url, t) => {
        clearTimeout(t)
        URL.revokeObjectURL(url)
      })
      handles.clear()
    }
  }, [])
  function download(file: File, direct = false) {
    if (!mounted.current) return
    const a = document.createElement('a')
    if (!('download' in a) || (ios && !direct)) {
      setHold(file)
      return
    }
    const url = URL.createObjectURL(file)
    try {
      a.href = url
      a.download = file.name
      document.body.append(a)
      a.click()
    } catch {
      setHold(file)
    } finally {
      a.remove()
      const t = window.setTimeout(() => {
        URL.revokeObjectURL(url)
        urls.current.delete(t)
      }, 5000)
      urls.current.set(t, url)
    }
  }
  async function share(file: File) {
    const data = { files: [file] }
    try {
      if (navigator.canShare?.(data) && navigator.share) {
        await navigator.share(data)
        return
      }
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') return
    }
    download(file)
  }
  async function printSheet() {
    if (busy) return
    setBusy(true)
    setError(false)
    try {
      download(await sheet(item))
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <div className="row">
        <button onClick={() => void share(item.file)}>{c.share}</button>
        <button
          className="primary"
          onClick={() => (ios ? void share(item.file) : download(item.file))}
        >
          {c.save}
        </button>
        <button onClick={printSheet} disabled={busy}>
          {busy ? c.printing : c.sheet}
        </button>
        {children}
      </div>
      {ios && <p className={'notice ' + s.saveHelp}>{c.iosSave}</p>}
      {error && (
        <p className="notice" role="alert">
          {c.exportError}
        </p>
      )}
      {hold && (
        <Modal title={c.hold} cancel={() => setHold(null)}>
          <Picture file={hold} alt={c.strip} />
          <div className="row">
            {'download' in HTMLAnchorElement.prototype && (
              <button className="primary" onClick={() => download(hold, true)}>
                {c.download}
              </button>
            )}
            <button onClick={() => setHold(null)}>{c.close}</button>
          </div>
        </Modal>
      )}
    </>
  )
}
export function Result({
  preview,
  reduced,
  sound,
  item,
  back,
  again,
  notice,
}: {
  item: Item
  back: () => void
  again: () => void
  sound: boolean
  preview: HTMLCanvasElement
  reduced: boolean
  notice: string
}) {
  return (
    <main className="page">
      <Bar back={back} />
      <div className={s.printer}>
        <h1>{c.strip}</h1>
      </div>
      <div className={s.feed}>
        <div
          className={s.paper}
          style={{
            aspectRatio: preview.width / preview.height,
            width: 'min(85vw, calc(min(55dvh,675px) * ' + preview.width / preview.height + '))',
          }}
        >
          <Proof preview={preview} />
          <Picture sound={sound} file={item.file} alt={c.strip} />
        </div>
      </div>
      <SaveBar item={item}>
        <button onClick={again}>{c.again}</button>
      </SaveBar>
      {reduced && (
        <p role="status" className="notice">
          {c.smaller}
        </p>
      )}
      {notice && (
        <p role="status" className="notice">
          {notice}
        </p>
      )}
    </main>
  )
}
export function Gallery({ back }: { back: () => void }) {
  const [items, setItems] = useState<Item[]>([]),
    [selected, select] = useState<Item | null>(null),
    [ask, confirm] = useState(false),
    [loading, setLoading] = useState(true),
    [err, setErr] = useState(false)
  useEffect(() => {
    let alive = true
    list()
      .then((rows) => {
        if (alive) setItems(rows)
      })
      .catch(() => {
        if (alive) setErr(true)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])
  async function erase() {
    try {
      await remove(selected?.id)
      setItems(selected ? items.filter((v) => v.id !== selected.id) : [])
      select(null)
    } catch {
      setErr(true)
    } finally {
      confirm(false)
    }
  }
  return (
    <main className="page">
      <Bar back={() => (selected ? select(null) : back())} />
      <h1 className={s.heading}>{c.gallery}</h1>
      {selected ? (
        <>
          <Picture file={selected.file} alt={c.strip} />
          <SaveBar item={selected}>
            <button onClick={() => confirm(true)}>{c.remove}</button>
          </SaveBar>
        </>
      ) : items.length ? (
        <>
          <div className={s.album}>
            {items.map((item, i) => (
              <button
                key={item.id}
                onClick={() => {
                  void fullSize(item)
                    .then(select)
                    .catch(() => setErr(true))
                }}
                aria-label={c.view(i + 1)}
              >
                <Picture file={item.file} alt={c.strip} />
                <small>{stamp(new Date(item.time))}</small>
              </button>
            ))}
          </div>
          <button onClick={() => confirm(true)}>{c.clear}</button>
        </>
      ) : (
        !err && (
          <p role="status" className="notice">
            {loading ? c.loading : c.empty}
          </p>
        )
      )}
      {err && (
        <p className="notice" role="alert">
          {c.readError}
        </p>
      )}
      {ask && (
        <Confirm
          title={selected ? c.deleteOne : c.deleteAll}
          label={selected ? c.remove : c.clear}
          cancel={() => confirm(false)}
          ok={erase}
        />
      )}
    </main>
  )
}
