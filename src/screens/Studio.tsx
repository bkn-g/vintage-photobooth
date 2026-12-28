import { useEffect, useRef, useState } from 'react'

import { Bar } from './Welcome'
import { Editor } from './Editor'

import { prepareArt, exportArt, type Art } from '../canvas/render'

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
  const mounted = useRef(false)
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
  }, [])
  async function make() {
    if (busy) return
    setBusy(true)
    try {
      const file = await exportArt(art)
      if (mounted.current) print(file)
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
