import type { LayoutId } from '../canvas/layouts'
export type Session = { screen: 'start' | 'layout'; layout: LayoutId }
export const initial: Session = { screen: 'start', layout: 'strip4' }
export type Action = { type: 'home' | 'begin' } | { type: 'layout'; layout: LayoutId }
export function reducer(state: Session, action: Action): Session {
  switch (action.type) {
    case 'home':
      return initial
    case 'begin':
      return { ...state, screen: 'layout' }
    case 'layout':
      return { ...state, layout: action.layout }
  }
}
