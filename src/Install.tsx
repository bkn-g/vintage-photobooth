import { useEffect, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { copy as c } from './copy'
interface Prompt extends Event {
  prompt: () => Promise<unknown>
}
function installed() {
  return (
    matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}
export function appleTouch() {
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  )
}
export function useInstall() {
  const {
    needRefresh: [available],
    updateServiceWorker,
  } = useRegisterSW()
  const [prompt, save] = useState<Prompt | null>(null)
  const [standalone, setInstalled] = useState(installed)
  useEffect(() => {
    function install(e: Event) {
      e.preventDefault()
      save(e as Prompt)
    }
    function complete() {
      setInstalled(true)
      save(null)
    }
    const query = matchMedia('(display-mode: standalone)')
    const onChange = () => setInstalled(installed())
    window.addEventListener('beforeinstallprompt', install)
    window.addEventListener('appinstalled', complete)
    query.addEventListener('change', onChange)
    return () => {
      window.removeEventListener('beforeinstallprompt', install)
      window.removeEventListener('appinstalled', complete)
      query.removeEventListener('change', onChange)
    }
  }, [])
  const ios = appleTouch()
  const [failed, setFailed] = useState(false)
  return (
    <>
      {available && (
        <div className="row">
          <span>{c.updateReady}</span>
          <button onClick={() => void updateServiceWorker(true).catch(() => setFailed(true))}>
            {c.update}
          </button>
        </div>
      )}
      {!standalone &&
        (prompt ? (
          <button
            onClick={() => {
              void prompt.prompt().catch(() => setFailed(true))
              save(null)
            }}
          >
            {c.install}
          </button>
        ) : (
          ios && <p className="fine">{c.ios}</p>
        ))}
      {failed && <p role="alert">{c.installError}</p>}
    </>
  )
}
