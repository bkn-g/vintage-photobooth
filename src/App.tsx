import { useReducer, useState, useEffect, useLayoutEffect } from 'react'
import { Welcome, Formats } from './screens/Welcome'
import { reducer, initial } from './state/session'
import { Camera, type Prefs, Review } from './screens/Camera'
import { Confirm, InApp } from './components'
import { copy as c } from './copy'
import { Booth, Settings } from './Booth'
import { release } from './canvas/filters'
import { Studio } from './screens/Studio'
import { Result, Gallery } from './screens/Gallery'
import { remember, type Item } from './storage'
import type { Art } from './canvas/render'
import { useInstall } from './Install'
export default function App() {
  const install = useInstall()
  const [booth, setBooth] = useState(false)
  const [settings, showSettings] = useState(false)
  const [state, send] = useReducer(reducer, initial)
  const [prefs, save] = useState<Prefs>({ timer: 3, mirror: true, sound: true })
  const [discard, confirm] = useState(false)
  const [art, setArt] = useState<Art | null>(null)
  const [file, setFile] = useState<{
    item: Item
    preview: HTMLCanvasElement
    reduced: boolean
  } | null>(null)
  const [notice, setNotice] = useState('')
  const back = () => {
    if (state.screen === 'print') setFile(null)
    send({ type: 'back' })
  }
  const begin = () => {
    send({ type: 'begin' })
  }
  const reset = () => {
    state.photos.forEach(release)
    setArt(null)
    setFile(null)
    setNotice('')
    confirm(false)
    send({ type: 'home' })
  }
  const dialog = discard && <Confirm title={c.discard} cancel={() => confirm(false)} ok={reset} />
  useLayoutEffect(() => {
    const main = document.querySelector('main')
    if (main) {
      main.tabIndex = -1
      main.focus({ preventScroll: true })
    }
    window.scrollTo(0, 0)
  }, [state.screen])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.key !== 'Escape' ||
        e.repeat ||
        e.defaultPrevented ||
        document.querySelector('dialog[open]')
      )
        return
      switch (state.screen) {
        case 'layout':
        case 'gallery':
          reset()
          break
        case 'review':
          confirm(true)
          break
        case 'studio':
        case 'print':
          back()
          break
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  return (
    <Booth active={state.screen !== 'start'} enabled={booth} expire={reset}>
      {view()}
      {settings && (
        <Settings on={booth} toggle={() => setBooth(!booth)} close={() => showSettings(false)} />
      )}
    </Booth>
  )
  function view() {
    switch (state.screen) {
      case 'start':
        return (
          <Welcome
            begin={begin}
            tools={
              <>
                <button onClick={() => send({ type: 'gallery' })}>{c.gallery}</button>
                <button onClick={() => showSettings(true)}>{c.settings}</button>
              </>
            }
          >
            <InApp />
            {install}
          </Welcome>
        )
      case 'gallery':
        return <Gallery back={reset} />
      case 'layout':
        return (
          <Formats
            active={state.layout}
            back={reset}
            choose={(layout) => send({ type: 'layout', layout })}
          />
        )
      case 'camera':
        return (
          <Camera
            state={state}
            prefs={prefs}
            save={save}
            back={back}
            done={(photos) => {
              state.photos.forEach((photo) => {
                if (!photos.includes(photo)) release(photo)
              })
              send({ type: 'done', photos })
            }}
          />
        )
      case 'review':
        return (
          <>
            <Review
              state={state}
              back={() => confirm(true)}
              retake={(index) => send({ type: 'retake', index })}
            >
              <button
                className="primary"
                onClick={() => {
                  setArt({
                    ...(art ?? {
                      filter: 'mono',
                      time: new Date(),
                      frame: 'film',
                      caption: '',
                      date: true,
                      stickers: [],
                    }),
                    layout: state.layout,
                    photos: state.photos,
                  })
                  send({ type: 'studio' })
                }}
              >
                {c.keep}
              </button>
            </Review>
            {dialog}
          </>
        )
      case 'studio':
        return (
          <Studio
            art={art!}
            change={setArt}
            back={back}
            print={(f, preview, reduced) => {
              const item = { id: f.name, file: f, time: Date.now(), layout: state.layout }
              setFile({ item, preview, reduced })
              setNotice('')
              void remember(item, preview)
                .then((evicted) => {
                  if (evicted) setNotice(c.full)
                })
                .catch(() => setNotice(c.writeError))
              send({ type: 'print' })
            }}
          />
        )
      case 'print':
        return (
          <>
            <Result
              sound={prefs.sound}
              item={file!.item}
              preview={file!.preview}
              reduced={file!.reduced}
              notice={notice}
              back={back}
              again={() => confirm(true)}
            />
            {dialog}
          </>
        )
    }
  }
}
