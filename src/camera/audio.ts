let audio: AudioContext | undefined
export function unlock() {
  if (!window.AudioContext) return
  try {
    audio ??= new AudioContext()
    if (audio.state !== 'running')
      void audio.resume().catch(() => {
        audio = undefined
      })
  } catch {
    audio = undefined
  }
}
export function feed() {
  const c = audio
  if (!c || c.state !== 'running') return
  const buffer = c.createBuffer(1, Math.floor(c.sampleRate * 1.12), c.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) {
    const t = (i / c.sampleRate) % 0.07
    samples[i] = (Math.random() - 0.5) * 0.11 * Math.exp(-t * 110)
  }
  const noise = c.createBufferSource()
  const roller = c.createBiquadFilter()
  roller.type = 'lowpass'
  roller.frequency.value = 1500
  noise.buffer = buffer
  noise.connect(roller).connect(c.destination)
  noise.start()
}
export function sound(shutter: boolean) {
  const c = audio
  if (!c || c.state !== 'running') return
  const t = c.currentTime,
    g = c.createGain()
  g.connect(c.destination)
  g.gain.setValueAtTime(0.001, t)
  g.gain.exponentialRampToValueAtTime(shutter ? 0.25 : 0.09, t + 0.006)
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.14)
  if (shutter) {
    const b = c.createBuffer(1, Math.floor(c.sampleRate * 0.14), c.sampleRate)
    const a = b.getChannelData(0)
    for (let i = 0; i < a.length; i++)
      a[i] =
        (Math.random() * 2 - 1) * (i / c.sampleRate > 0.035 && i / c.sampleRate < 0.056 ? 0.05 : 1)
    const src = c.createBufferSource()
    src.buffer = b
    src.connect(g)
    src.start()
  } else {
    const o = c.createOscillator()
    o.frequency.value = 860
    o.connect(g)
    o.start()
    o.stop(t + 0.14)
  }
}
