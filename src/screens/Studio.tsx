import { useEffect, useRef, useState } from 'react'
import { copy as c } from '../copy'
import { Bar } from './Welcome'
import { layouts } from '../canvas/layouts'
import { filters } from '../canvas/filters'
import { prepareArt, renderComposition, exportArt, type Art } from '../canvas/render'
import s from './Studio.module.css'
export function Picture({ file, alt }: { file: Blob; alt: string }) {
  const ref = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const src = URL.createObjectURL(file)
    ref.current!.src = src
    return () => URL.revokeObjectURL(src)
  }, [file])
  return <img className={s.print} alt={alt} ref={ref} />
}
export function download(file: File) {
  const src = URL.createObjectURL(file),
    a = document.createElement('a')
  a.href = src
  a.download = file.name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(src), 3000)
}
export function Studio({
  art,
  change,
  back,
  print,
}: {
  art: Art
  change: (a: Art) => void
  back: () => void
  print: (file: File) => void
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(false)
  const { width, height } = layouts[art.layout]
  useEffect(() => {
    let alive = true
    prepareArt()
      .then(() => {
        if (alive) {
          renderComposition(ref.current!.getContext('2d')!, art, 0.5)
          setError(false)
        }
      })
      .catch(() => {
        if (alive) setError(true)
      })
    return () => {
      alive = false
    }
  }, [art])
  async function make() {
    if (busy) return
    setBusy(true)
    try {
      print(await exportArt(art))
    } catch {
      setError(true)
      setBusy(false)
    }
  }
  return (
    <main className="page">
      <Bar back={back} />
      <div className={s.table}>
        <div className={s.work}>
          <canvas
            ref={ref}
            className={s.preview}
            width={width / 2}
            height={height / 2}
            aria-label={c.strip}
          />
        </div>
        <section className={s.console}>
          <h2>{c.filter}</h2>
          <div className={s.options}>
            {filters.map((f) => (
              <button
                key={f}
                aria-pressed={f === art.filter}
                onClick={() => change({ ...art, filter: f })}
              >
                {c.filters[f]}
              </button>
            ))}
          </div>
          {error && <p role="alert">{c.exportError}</p>}
          <button className={'primary ' + s.printButton} onClick={make} disabled={busy}>
            {busy ? c.printing : c.print}
          </button>
        </section>
      </div>
    </main>
  )
}
export function Result({ file, back, again }: { file: File; back: () => void; again: () => void }) {
  return (
    <main className="page">
      <Bar back={back} />
      <div className={s.printer}>
        <h1>{c.strip}</h1>
      </div>
      <div className={s.feed}>
        <Picture file={file} alt={c.strip} />
      </div>
      <div className="row">
        <button className="primary" onClick={() => download(file)}>
          {c.save}
        </button>
        <button onClick={again}>{c.again}</button>
      </div>
    </main>
  )
}
