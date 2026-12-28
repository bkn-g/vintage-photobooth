import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { layouts } from '../canvas/layouts'
import { copy as c } from '../copy'
import type { Photo, Session } from '../state/session'
import { Bar } from './Welcome'
import { Thumbnail, InApp } from '../components'
import { useCamera } from '../camera/useCamera'
import { capture } from '../camera/capture'
import { sound, unlock } from '../camera/audio'
import s from './Camera.module.css'
export type Prefs = { timer: number; mirror: boolean; sound: boolean }
export function Camera({
  state,
  prefs,
  save,
  done,
  back,
}: {
  state: Session
  prefs: Prefs
  save: (prefs: Prefs) => void
  done: (photos: Photo[]) => void
  back: () => void
}) {
  const { slots } = layouts[state.layout],
    target = slots[0]!
  const [count, setCount] = useState(0),
    [progress, setProgress] = useState(0),
    [shots, setShots] = useState<Photo[]>([]),
    [flash, setFlash] = useState(false)
  const running = useRef(false),
    timer = useRef(0)
  const stop = useCallback(() => {
    running.current = false
    clearTimeout(timer.current)
  }, [])
  const cancel = useCallback(() => {
    stop()
    setCount(0)
    setProgress(0)
    setFlash(false)
    setShots([])
  }, [stop])
  const cam = useCamera(cancel)
  const { status, video } = cam
  const ready = status === 'ready',
    visible = ready || status === 'asking'
  const goal = state.retake === null ? slots.length : 1
  const update = (p: Partial<Prefs>) => save({ ...prefs, ...p })
  useEffect(() => stop, [stop])
  function shoot() {
    if (!ready || running.current || !video.current?.videoWidth) return
    if (prefs.sound) unlock()
    running.current = true
    const photos = state.retake === null ? [] : state.photos.slice()
    let i = 0
    function tick(n: number) {
      if (!running.current) return
      setCount(n)
      setProgress(i + 1)
      if (n > 0) {
        if (prefs.sound) sound(false)
        timer.current = window.setTimeout(() => tick(n - 1), 1000)
        return
      }
      const el = video.current
      if (!el || !el.videoWidth || el.readyState < 2) {
        cancel()
        cam.fail()
        return
      }
      try {
        photos[state.retake ?? i] = capture(el, target, prefs.mirror)
      } catch {
        cancel()
        cam.fail()
        return
      }
      if (prefs.sound) sound(true)
      window.dispatchEvent(new Event('booth-shot'))
      setFlash(true)
      setShots(photos.slice())
      i++
      timer.current = window.setTimeout(() => {
        setFlash(false)
        if (i === goal) {
          stop()
          done(photos)
        } else tick(prefs.timer)
      }, 210)
    }
    tick(prefs.timer)
  }
  const active = progress > 0
  const exit = () => (active ? cancel() : back())
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.repeat || document.querySelector('dialog[open]')) return
      if (e.key === 'Escape') {
        e.preventDefault()
        exit()
      }
      if (
        (e.key === 'Enter' || e.key === ' ') &&
        !(e.target instanceof HTMLSelectElement) &&
        !(e.target instanceof HTMLButtonElement)
      ) {
        e.preventDefault()
        if (ready) shoot()
        else if (status !== 'asking') cam.start()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  const mobile = matchMedia('(pointer:coarse)').matches
  const error = status !== 'idle' && !visible ? c.errors[status] : null
  return (
    <main data-shooting={active} className={visible ? s.booth : 'page'}>
      {!visible && (
        <>
          <Bar back={back} />
          <div className={'center ' + s.permission}>
            <div className={s.lens} />
            <h1>{c.permission}</h1>
            <p role={error ? 'alert' : undefined}>{error ?? c.privacy}</p>
            {status === 'unsupported' && <InApp force />}
            <button className="primary" onClick={() => cam.start()}>
              {error ? c.retry : c.allow}
            </button>
          </div>
        </>
      )}
      <div hidden={!visible} className={s.view}>
        <div className={s.tools}>
          <button onClick={exit}>{active ? c.cancel : c.back}</button>
          {active ? (
            <strong role="status">{c.counter(progress, goal)}</strong>
          ) : (
            <div className={s.timers} role="group" aria-label={c.timer}>
              {[3, 5, 10].map((n) => (
                <button
                  key={n}
                  aria-pressed={prefs.timer === n}
                  onClick={() => update({ timer: n })}
                >
                  {c.seconds(n)}
                </button>
              ))}
            </div>
          )}
          <button
            aria-pressed={prefs.sound}
            disabled={active}
            onClick={() => {
              unlock()
              update({ sound: !prefs.sound })
            }}
          >
            {c.sound}
          </button>
        </div>
        <div className={s.space}>
          <div
            className={s.monitor}
            style={{
              aspectRatio: target.w / target.h,
              width: 'min(100cqw, calc(var(--preview-height) * ' + target.w / target.h + '))',
            }}
          >
            <video
              ref={video}
              aria-label={c.preview}
              muted
              autoPlay
              playsInline
              style={{ transform: prefs.mirror ? 'scaleX(-1)' : 'none' }}
            />
            {status === 'asking' && <p>{c.asking}</p>}
            {count > 0 && (
              <b role="timer" className={s.countdown} aria-live="polite" aria-atomic="true">
                {count}
              </b>
            )}
            {flash && <div className={s.flash} />}
          </div>
          <div className={s.controls}>
            {active ? (
              <>
                <div className={s.roll}>
                  {slots.map((_, i) => {
                    const shot = shots[i] ?? (state.retake !== null ? state.photos[i] : null)
                    return <span key={i}>{shot ? <Thumbnail photo={shot} /> : i + 1}</span>
                  })}
                </div>
                <p className="stamp">{c.look}</p>
              </>
            ) : (
              <div className={s.action}>
                <button
                  aria-pressed={prefs.mirror}
                  onClick={() => update({ mirror: !prefs.mirror })}
                >
                  {c.mirror}
                </button>
                <button
                  className={s.shutter}
                  disabled={!ready}
                  aria-label={c.shoot}
                  onClick={shoot}
                />
                {mobile ? (
                  <button onClick={cam.flip} disabled={!ready}>
                    {c.flip}
                  </button>
                ) : cam.devices.length > 0 ? (
                  <select
                    aria-label={c.camera}
                    value={cam.current}
                    onChange={(e) => cam.start({ device: e.target.value, facing: 'user' })}
                  >
                    {cam.devices.map((d, i) => (
                      <option key={d.deviceId} value={d.deviceId}>
                        {d.label || c.camera + ' ' + (i + 1)}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="stamp">{c.count(goal)}</span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
export function Review({
  state,
  back,
  retake,
  children,
}: {
  state: Session
  back: () => void
  retake: (i: number | null) => void
  children?: ReactNode
}) {
  return (
    <main className="page">
      <Bar back={back} />
      <div className="center">
        <h1>{c.review}</h1>
        <p>{c.reviewHelp}</p>
        <div className={s.review}>
          {state.photos.map((photo, i) => (
            <button
              className={s.thumb}
              key={i}
              aria-label={c.single(i + 1)}
              onClick={() => retake(i)}
            >
              <Thumbnail photo={photo} />
              <span>
                {c.retake} {i + 1}
              </span>
            </button>
          ))}
        </div>
        <div className="row">
          <button onClick={() => retake(null)}>{c.all}</button>
          {children}
        </div>
      </div>
    </main>
  )
}
