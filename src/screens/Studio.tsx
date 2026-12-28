import { useEffect, useRef, useState } from 'react'
import { copy as c } from '../copy'
import { Bar } from './Welcome'
import { Editor } from './Editor'

import { prepareArt, exportArt, type Art } from '../canvas/render'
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
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(false)

  useEffect(() => {
    let alive = true
    prepareArt()
      .then(() => {
        if (alive) {
          setReady(true)
          setError(false)
        }
      })
      .catch(() => {
        if (alive) setError(true)
      })
    return () => {
      alive = false
    }
  }, [])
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
      <Editor art={art} change={change} print={make} ready={ready} error={error} busy={busy} />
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
