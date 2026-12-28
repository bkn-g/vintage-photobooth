import { useRef, useState, useLayoutEffect, type PointerEvent } from 'react'
import { copy as c } from '../copy'
import { filters } from '../canvas/filters'
import { frames, motifs, stickerURL, type Sticker, type Motif } from '../canvas/art'
import { layouts } from '../canvas/layouts'
import { renderComposition, type Art } from '../canvas/render'
import s from './Studio.module.css'
type Props = {
  art: Art
  change: (next: Art) => void
  print: (preview: HTMLCanvasElement) => void
  retry: () => void
  busy: boolean
  ready: boolean
  error: boolean
}
const clamp = (x: number, y: number, z: number) => Math.max(y, Math.min(z, x))
export function Editor({ art, change, print, retry, busy, ready, error }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [tab, setTab] = useState<'filter' | 'frame' | 'stickers' | 'caption'>('filter')
  const [id, select] = useState(0)
  const history = useRef<Art[]>([])
  const [depth, setDepth] = useState(0)
  const { width, height } = layouts[art.layout]
  const selected = art.stickers.find((t) => t.id === id)
  const gesture = useRef<{
    x: number
    y: number
    before: Sticker
    turn: boolean
    pointer: number
  } | null>(null)
  useLayoutEffect(() => {
    if (ready) renderComposition(canvas.current!.getContext('2d')!, art, 0.5)
  }, [art, ready])
  function record() {
    history.current.push(art)
    if (history.current.length > 40) history.current.shift()
    setDepth(history.current.length)
  }
  function update(values: Partial<Art>) {
    record()
    change({ ...art, ...values })
  }
  function undo() {
    const prior = history.current.pop()
    if (prior) {
      change(prior)
      select(0)
      setDepth(history.current.length)
    }
  }
  function add(kind: Motif) {
    const newId = 1 + Math.max(0, ...art.stickers.map((t) => t.id))
    update({
      stickers: [
        ...art.stickers,
        { id: newId, kind, x: width * 0.5, y: height * 0.4, size: 310, angle: 0 },
      ],
    })
    select(newId)
  }
  function patch(item: Sticker, v: Partial<Sticker>) {
    change({
      ...art,
      stickers: art.stickers.map((t) => (t.id === item.id ? { ...item, ...v } : t)),
    })
  }
  function point(e: PointerEvent) {
    const box = canvas.current!.getBoundingClientRect()
    return {
      x: ((e.clientX - box.left) * width) / box.width,
      y: ((e.clientY - box.top) * height) / box.height,
    }
  }
  function start(e: PointerEvent, turn = false) {
    if (busy || !e.isPrimary) return
    e.stopPropagation()
    const p = point(e),
      t = turn
        ? selected
        : [...art.stickers]
            .reverse()
            .find((v) => Math.hypot(p.x - v.x, p.y - v.y) < Math.max(100, v.size * 0.64))
    select(t?.id ?? 0)
    if (!t) return
    setTab('stickers')
    record()
    gesture.current = { ...p, before: t, turn, pointer: e.pointerId }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e: PointerEvent) {
    const g = gesture.current
    if (busy || !g || g.pointer !== e.pointerId) return
    const p = point(e),
      v = g.before
    if (g.turn) {
      const ratio = Math.hypot(p.x - v.x, p.y - v.y) / Math.max(1, Math.hypot(g.x - v.x, g.y - v.y))
      patch(v, {
        size: clamp(v.size * ratio, 96, 950),
        angle: v.angle + Math.atan2(p.y - v.y, p.x - v.x) - Math.atan2(g.y - v.y, g.x - v.x),
      })
    } else
      patch(v, {
        x: clamp(v.x + p.x - g.x, 30, width - 30),
        y: clamp(v.y + p.y - g.y, 30, height - 30),
      })
  }
  return (
    <div className={s.table}>
      <div
        className={s.work}
        onPointerDown={(e) => start(e)}
        onPointerMove={move}
        onLostPointerCapture={() => {
          gesture.current = null
        }}
        onPointerUp={() => {
          gesture.current = null
        }}
        onPointerCancel={() => {
          gesture.current = null
        }}
      >
        <canvas
          ref={canvas}
          className={s.preview}
          width={width / 2}
          height={height / 2}
          aria-label={c.strip}
        />
        {selected && tab === 'stickers' && (
          <div
            className={s.selection}
            style={{
              width: (100 * selected.size) / width + '%',
              left: (100 * selected.x) / width + '%',
              top: (100 * selected.y) / height + '%',
              transform: 'translate(-50%,-50%) rotate(' + selected.angle + 'rad)',
            }}
          >
            <button
              onPointerDown={(e) => start(e, true)}
              aria-label={c.handle}
              className={s.handle}
              onClick={(e) => {
                if (e.detail === 0) {
                  record()
                  patch(selected, { angle: selected.angle + 0.2 })
                }
              }}
            />
          </div>
        )}
      </div>
      <section className={s.console}>
        <div className={s.tabs}>
          {(['filter', 'frame', 'stickers', 'caption'] as const).map((k) => (
            <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>
              {c[k]}
            </button>
          ))}
        </div>
        <fieldset disabled={busy} className={s.options}>
          {tab === 'filter' &&
            filters.map((f) => (
              <button key={f} aria-pressed={art.filter === f} onClick={() => update({ filter: f })}>
                {c.filters[f]}
              </button>
            ))}
          {tab === 'frame' &&
            frames.map((f) => (
              <button key={f} aria-pressed={art.frame === f} onClick={() => update({ frame: f })}>
                {c.frames[f]}
              </button>
            ))}
          {tab === 'caption' && (
            <>
              <label>
                {c.caption}
                <input
                  type="text"
                  maxLength={30}
                  value={art.caption}
                  onChange={(e) => update({ caption: e.target.value.slice(0, 30) })}
                />
              </label>
              <button aria-pressed={art.date} onClick={() => update({ date: !art.date })}>
                {c.date}
              </button>
            </>
          )}
          {tab === 'stickers' && (
            <>
              <div className={s.tray}>
                {motifs.map((k) => (
                  <button key={k} aria-label={c.motifs[k]} onClick={() => add(k)}>
                    <img alt="" src={stickerURL(k)} width="32" height="32" />
                  </button>
                ))}
              </div>
              {selected && (
                <>
                  <p className="fine">{c.move}</p>
                  <button
                    onClick={() => update({ stickers: art.stickers.filter((t) => t.id !== id) })}
                  >
                    {c.remove}
                  </button>
                  <button
                    onClick={() =>
                      update({ stickers: [...art.stickers.filter((t) => t.id !== id), selected] })
                    }
                  >
                    {c.front}
                  </button>
                  <div className={s.ranges}>
                    {(['size', 'angle'] as const).map((k) => (
                      <label key={k}>
                        {c[k]}
                        <input
                          type="range"
                          min={k === 'size' ? 96 : -3.15}
                          max={k === 'size' ? 950 : 3.15}
                          step={k === 'size' ? 1 : 0.01}
                          value={selected[k]}
                          onChange={(e) => {
                            record()
                            patch(selected, { [k]: Number(e.target.value) })
                          }}
                        />
                      </label>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </fieldset>
        {error && <p role="alert">{c.exportError}</p>}
        <div className={s.finish}>
          <button onClick={undo} disabled={!depth || busy}>
            {c.undo}
          </button>
          <button
            className={'primary ' + s.printButton}
            onClick={() => (ready ? print(canvas.current!) : retry())}
            disabled={busy || (!ready && !error)}
          >
            {busy ? c.printing : error ? c.retry : c.print}
          </button>
        </div>
      </section>
    </div>
  )
}
