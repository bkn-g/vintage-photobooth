import { useReducer, useState } from 'react'
import { Welcome, Formats } from './screens/Welcome'
import { reducer, initial } from './state/session'
import { Camera, type Prefs, Review } from './screens/Camera'
import { Confirm, InApp } from './components'
import { copy as c } from './copy'
import { unlock } from './camera/audio'
import { Studio } from './screens/Studio'
import { Result, Gallery } from './screens/Gallery'
import { remember, type Item } from './storage'
import type { Art } from './canvas/render'
import { useInstall } from './Install'
export default function App() {
  const install = useInstall()
  const [state, send] = useReducer(reducer, initial)
  const [prefs, save] = useState<Prefs>({ timer: 3, mirror: true, sound: true })
  const [discard, confirm] = useState(false)
  const [art, setArt] = useState<Art | null>(null)
  const [file, setFile] = useState<Item | null>(null)
  const [notice, setNotice] = useState('')
  const back = () => send({ type: 'back' })
  const begin = () => {
    unlock()
    send({ type: 'begin' })
  }
  const reset = () => {
    setArt(null)
    setFile(null)
    setNotice('')
    confirm(false)
    send({ type: 'home' })
  }
  const dialog = discard && <Confirm title={c.discard} cancel={() => confirm(false)} ok={reset} />
  switch (state.screen) {
    case 'start':
      return (
        <Welcome
          begin={begin}
          tools={<button onClick={() => send({ type: 'gallery' })}>{c.gallery}</button>}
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
          done={(photos) => send({ type: 'done', photos })}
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
          print={(f) => {
            const item = { id: f.name, file: f, time: Date.now(), layout: state.layout }
            setFile(item)
            setNotice('')
            void remember(item)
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
          <Result item={file!} notice={notice} back={back} again={() => confirm(true)} />
          {dialog}
        </>
      )
  }
}
