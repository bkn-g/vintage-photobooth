import { useEffect, useState, useEffectEvent, type ReactNode } from 'react'
import { copy as c } from './copy'
import { Modal } from './components'
export function Booth({
  children,
  expire,
  active,
  enabled,
}: {
  children: ReactNode
  expire: () => void
  active: boolean
  enabled: boolean
}) {
  const [warning, warn] = useState(false)
  const [activity, stay] = useState(0)
  const reset = useEffectEvent(expire)
  useEffect(() => {
    if (!enabled) return
    let lock: WakeLockSentinel | undefined,
      closed = false
    async function obtain() {
      if (document.hidden || closed || !navigator.wakeLock || (lock && !lock.released)) return
      try {
        const next = await navigator.wakeLock.request('screen')
        if (closed) await next.release()
        else lock = next
      } catch {
        return
      }
    }
    void obtain()
    document.addEventListener('visibilitychange', obtain)
    return () => {
      closed = true
      document.removeEventListener('visibilitychange', obtain)
      void lock?.release().catch(() => undefined)
    }
  }, [enabled])
  useEffect(() => {
    if (!enabled || !active) return
    let timer = 0
    function begin() {
      clearTimeout(timer)
      timer = window.setTimeout(
        () => {
          if (document.querySelector('[data-shooting="true"]')) {
            begin()
            return
          }
          if (warning) {
            warn(false)
            reset()
          } else warn(true)
        },
        warning ? 10000 : 50000,
      )
    }
    function activityEvent(e: Event) {
      if (warning || (e.type === 'pointermove' && (e as PointerEvent).buttons === 0)) return
      begin()
    }
    const events = ['pointerdown', 'pointermove', 'keydown', 'input', 'booth-shot', 'wheel']
    events.forEach((k) => window.addEventListener(k, activityEvent, { passive: true }))
    begin()
    return () => {
      clearTimeout(timer)
      events.forEach((k) => window.removeEventListener(k, activityEvent))
    }
  }, [active, enabled, activity, warning])
  const dismiss = () => {
    warn(false)
    stay((n) => n + 1)
  }
  return (
    <>
      {children}
      {enabled && active && warning && (
        <Modal title={c.idle} cancel={dismiss}>
          <button className="primary" onClick={dismiss}>
            {c.stay}
          </button>
        </Modal>
      )}
    </>
  )
}
export function Settings({
  on,
  toggle,
  close,
}: {
  on: boolean
  toggle: () => void
  close: () => void
}) {
  const [full, setFull] = useState(!!document.fullscreenElement)
  const [failed, fail] = useState(false)
  useEffect(() => {
    function change() {
      setFull(!!document.fullscreenElement)
    }
    document.addEventListener('fullscreenchange', change)
    return () => document.removeEventListener('fullscreenchange', change)
  }, [])
  async function screen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
      fail(false)
    } catch {
      fail(true)
    }
  }
  return (
    <Modal title={c.settings} cancel={close}>
      <p>{c.boothHelp}</p>
      <div className="row" style={{ marginTop: 20 }}>
        <button aria-pressed={on} onClick={toggle}>
          {c.mode} · {on ? c.on : c.off}
        </button>
        {document.fullscreenEnabled && (
          <button onClick={screen}>{full ? c.leaveFull : c.fullscreen}</button>
        )}
        <button className="primary" onClick={close}>
          {c.close}
        </button>
      </div>
      {failed && <p role="alert">{c.noFull}</p>}
    </Modal>
  )
}
