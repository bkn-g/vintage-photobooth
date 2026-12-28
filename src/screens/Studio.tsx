import { useEffect, useState } from 'react'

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
