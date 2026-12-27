import { useEffect, useRef, useState } from 'react'
import { classify } from './capture'
type Status = 'idle' | 'asking' | 'ready' | ReturnType<typeof classify>
type Selection = { facing: 'user' | 'environment'; device?: string }
export function useCamera(interrupt: () => void) {
  const video = useRef<HTMLVideoElement>(null)
  const [request, setRequest] = useState<Selection | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([])
  const [current, setCurrent] = useState('')
  function start(next: Selection = request ?? { facing: 'user' }) {
    setStatus('asking')
    setRequest({ ...next })
  }
  useEffect(() => {
    if (!request) return
    const el = video.current!,
      options: MediaTrackConstraints = {
        width: { ideal: 1920 },
        height: { ideal: 1080 },
        ...(request.device
          ? { deviceId: { ideal: request.device } }
          : { facingMode: { ideal: request.facing } }),
      }
    let gen = 0,
      stream: MediaStream | undefined,
      connecting = false
    function stop() {
      gen++
      connecting = false
      if (stream)
        for (const track of stream.getTracks()) {
          track.onended = null
          track.stop()
        }
      stream = undefined
      el.onloadeddata = null
      el.srcObject = null
    }
    async function connect() {
      if (connecting || stream || document.hidden) return
      if (!navigator.mediaDevices?.getUserMedia || !window.isSecureContext) {
        setStatus('unsupported')
        return
      }
      const active = gen
      connecting = true
      try {
        const media = await navigator.mediaDevices.getUserMedia({ audio: false, video: options })
        if (active !== gen) {
          media.getTracks().forEach((t) => t.stop())
          return
        }
        stream = media
        const track = media.getVideoTracks()[0]
        if (!track) throw new DOMException('stream', 'NotFoundError')
        track.onended = () => {
          if (active === gen) {
            stop()
            interrupt()
            setStatus('busy')
          }
        }
        el.srcObject = media
        await el.play()
        if (active !== gen) return
        setCurrent(track.getSettings().deviceId ?? '')
        if (el.videoWidth > 0) setStatus('ready')
        else
          el.onloadeddata = () => {
            if (active === gen && el.videoWidth > 0) setStatus('ready')
          }
        const all = await navigator.mediaDevices.enumerateDevices?.().catch(() => [])
        if (active === gen) setDevices((all ?? []).filter((d) => d.kind === 'videoinput'))
      } catch (e) {
        if (active === gen) {
          stop()
          setStatus(classify(e))
        }
      }
    }
    function hide() {
      stop()
      interrupt()
      setStatus('asking')
    }
    function show() {
      void connect()
    }
    function visibility() {
      if (document.hidden) hide()
      else show()
    }
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pagehide', hide)
    window.addEventListener('pageshow', show)
    queueMicrotask(() => {
      if (gen === 0) show()
    })
    return () => {
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pagehide', hide)
      window.removeEventListener('pageshow', show)
      stop()
    }
  }, [request, interrupt])
  return {
    video,
    status,
    devices,
    current,
    start,
    fail: () => {
      setRequest(null)
      setStatus('busy')
    },
    flip: () => start({ facing: request?.facing === 'user' ? 'environment' : 'user' }),
  }
}
