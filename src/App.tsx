import { useReducer } from 'react'
import { Welcome, Formats } from './screens/Welcome'
import { reducer, initial } from './state/session'
export default function App() {
  const [state, send] = useReducer(reducer, initial)
  return state.screen === 'start' ? (
    <Welcome begin={() => send({ type: 'begin' })} />
  ) : (
    <Formats
      active={state.layout}
      back={() => send({ type: 'home' })}
      choose={(layout) => send({ type: 'layout', layout })}
    />
  )
}
