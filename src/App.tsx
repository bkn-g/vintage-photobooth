import { useReducer, useState } from 'react'
import { Welcome, Formats } from './screens/Welcome'
import { reducer, initial } from './state/session'
import { Camera, type Prefs, Review } from './screens/Camera'
import { Confirm, InApp } from './components'
import { copy as c } from './copy'
import { unlock } from './camera/audio'
export default function App() {
  const [state, send] = useReducer(reducer, initial)
  const [prefs, save] = useState<Prefs>({ timer: 3, mirror: true, sound: true })
  const [discard, confirm] = useState(false)
  const back = () => send({ type: 'back' })
  const begin = () => {
    unlock()
    send({ type: 'begin' })
  }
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
          back={() => send({ type: 'home' })}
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
          />
          {discard && (
            <Confirm
              title={c.discard}
              cancel={() => confirm(false)}
              ok={() => {
                confirm(false)
                back()
              }}
            />
          )}
        </>
      )
  }
}
