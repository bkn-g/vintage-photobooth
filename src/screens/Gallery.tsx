import { useRef, useState, useEffect, type ReactNode } from 'react'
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
    const src = URL.createObjectURL(file)
    ref.current!.src = src
    return () => URL.revokeObjectURL(src)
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
function SaveBar({ item, children }: { item: Item; children: ReactNode }) {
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
  function download(file: File) {
    if (!mounted.current) return
    const a = document.createElement('a')
    if (
      !('download' in a) ||
      /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    ) {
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
  async function share() {
    const data = { files: [item.file] }
    try {
      if (navigator.canShare?.(data) && navigator.share) {
        await navigator.share(data)
        return
      }
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') return
    }
    download(item.file)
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
        <button onClick={share}>{c.share}</button>
        <button className="primary" onClick={() => download(item.file)}>
          {c.save}
        </button>
        <button onClick={printSheet} disabled={busy}>
          {busy ? c.printing : c.sheet}
        </button>
        {children}
      </div>
      {error && (
        <p className="notice" role="alert">
          {c.exportError}
        </p>
      )}
      {hold && (
        <Modal title={c.hold} cancel={() => setHold(null)}>
          <Picture file={hold} alt={c.strip} />
          <button onClick={() => setHold(null)}>{c.close}</button>
        </Modal>
      )}
    </>
  )
}
export function Result({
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
  notice: string
}) {
  return (
    <main className="page">
      <Bar back={back} />
      <div className={s.printer}>
        <h1>{c.strip}</h1>
      </div>
      <div className={s.feed}>
        <Picture sound={sound} file={item.file} alt={c.strip} />
      </div>
      <SaveBar item={item}>
        <button onClick={again}>{c.again}</button>
      </SaveBar>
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
