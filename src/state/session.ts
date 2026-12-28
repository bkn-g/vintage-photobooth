import type { LayoutId } from '../canvas/layouts'
export type Photo = HTMLCanvasElement
export type Session = {
  screen: 'start' | 'layout' | 'camera' | 'review' | 'studio' | 'print' | 'gallery'
  layout: LayoutId
  photos: Photo[]
  retake: number | null
}
export const initial: Session = { screen: 'start', layout: 'strip4', photos: [], retake: null }
export type Action =
  | { type: 'home' | 'begin' | 'back' | 'studio' | 'print' | 'gallery' }
  | { type: 'layout'; layout: LayoutId }
  | { type: 'retake'; index: number | null }
  | { type: 'done'; photos: Photo[] }
export function reducer(state: Session, action: Action): Session {
  switch (action.type) {
    case 'gallery':
    case 'studio':
    case 'print':
      return { ...state, screen: action.type }
    case 'home':
      return initial
    case 'begin':
      return { ...initial, screen: 'layout' }
    case 'layout':
      return { ...initial, screen: 'camera', layout: action.layout }
    case 'retake':
      return { ...state, screen: 'camera', retake: action.index }
    case 'done':
      return { ...state, screen: 'review', photos: action.photos, retake: null }
    case 'back':
      if (state.screen === 'studio') return { ...state, screen: 'review' }
      if (state.screen === 'print') return { ...state, screen: 'studio' }
      return state.screen === 'camera' && state.photos.length
        ? { ...state, screen: 'review', retake: null }
        : { ...initial, screen: 'layout', layout: state.layout }
  }
}
