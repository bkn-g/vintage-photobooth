import { useReducer, useState } from 'react'
import { Welcome, Formats } from './screens/Welcome'
import { reducer, initial } from './state/session'
import { Camera, type Prefs, Review } from './screens/Camera'
import { Confirm, InApp } from './components'
import { copy as c } from './copy'
import { unlock } from './camera/audio'
import { Studio, Result } from './screens/Studio'
import type { Art } from './canvas/render'
export default function App() {
  const [state, send] = useReducer(reducer, initial)
  const [prefs, save] = useState<Prefs>({ timer: 3, mirror: true, sound: true })
  const [discard, confirm] = useState(false)
  const [art, setArt] = useState<Art | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const back = () => send({ type: 'back' })
  const begin = () => {
    unlock()
    send({ type: 'begin' })
  }
  const reset = () => {
    setArt(null)
    setFile(null)
    confirm(false)
    send({ type: 'home' })
  }
  const dialog = discard && <Confirm title={c.discard} cancel={() => confirm(false)} ok={reset} />
  switch (state.screen) {
    case 'start':
      return (
        <Welcome begin={begin}>
          <InApp />
        </Welcome>
      )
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
            setFile(f)
            send({ type: 'print' })
          }}
        />
      )
    case 'print':
      return (
        <>
          <Result file={file!} back={back} again={() => confirm(true)} />
          {dialog}
        </>
      )
  }
}
