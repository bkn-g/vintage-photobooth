import { useEffect, useRef, useState } from 'react'

import { Bar } from './Welcome'
import { Editor } from './Editor'

import { prepareArt, exportArt, encode, filename, type Art } from '../canvas/render'

export function Studio({
  art,
  change,
  back,
  print,
}: {
  art: Art
  change: (a: Art) => void
  back: () => void
  print: (file: File, preview: HTMLCanvasElement, reduced: boolean) => void
}) {
  const mounted = useRef(false)
  const [attempt, setAttempt] = useState(0)
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(false)

  useEffect(() => {
    mounted.current = true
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
      mounted.current = false
      alive = false
    }
  }, [attempt])
  async function make(preview: HTMLCanvasElement) {
    if (busy) return
    setBusy(true)
    setError(false)
    try {
      let file: File,
        reduced = false
      try {
        file = await exportArt(art)
      } catch {
        if (!mounted.current) return
        // Keep the edited photo available even if the phone refuses a large canvas.
        file = await encode(preview, filename(new Date()))
        reduced = true
      }
      if (mounted.current) print(file, preview, reduced)
    } catch {
      if (mounted.current) {
        setError(true)
        setBusy(false)
      }
    }
  }
  return (
    <main className="page">
      <Bar back={back} />
      <Editor
        art={art}
        change={change}
        print={make}
        retry={() => {
          setError(false)
          setAttempt((n) => n + 1)
        }}
        ready={ready}
        error={error}
        busy={busy}
      />
    </main>
  )
}
