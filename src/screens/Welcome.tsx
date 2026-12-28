import { unlock } from '../camera/audio'
import { useState, useEffect, useRef, type ReactNode } from 'react'
import { brand } from '../brand'
import { copy as c } from '../copy'
import { layouts, layoutIds, type LayoutId } from '../canvas/layouts'
import s from './Welcome.module.css'
function Studs() {
  return (
    <div className={s.studs} aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </div>
  )
}
function Bulbs() {
  return (
    <div className={s.bulbs} aria-hidden="true">
      {Array.from({ length: 11 }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  )
}
export function Welcome({
  begin,
  tools,
  children,
}: {
  begin: () => void
  tools?: ReactNode
  children?: ReactNode
}) {
  const [opening, setOpening] = useState(false)
  const timer = useRef(0)
  function start() {
    if (timer.current || document.querySelector('dialog[open]')) return
    unlock()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) begin()
    else {
      setOpening(true)
      timer.current = window.setTimeout(begin, 700)
    }
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.repeat || e.defaultPrevented || document.querySelector('dialog[open]')) return
      if (e.key === 'Escape' && timer.current) {
        clearTimeout(timer.current)
        timer.current = 0
        setOpening(false)
        return
      }
      if (
        (e.key === 'Enter' || e.key === ' ') &&
        !(e.target instanceof HTMLButtonElement) &&
        !(e.target instanceof HTMLInputElement)
      ) {
        e.preventDefault()
        start()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  return (
    <main className={s.stage} data-opening={opening}>
      <section className={s.machine}>
        <header className={s.header}>
          <Studs />
          <div className={s.words}>
            <span>{c.automatic}</span>
            <h1>
              <img src={brand.logo} alt={brand.name} />
            </h1>
            <span>{c.number}</span>
          </div>
        </header>
        <div className={s.cabinet}>
          <Bulbs />
          <div className={s.drape}>
            <div className={s.curtain} aria-hidden="true">
              <i />
              <i />
            </div>
            <div className={s.card}>
              <div className={s.ticket}>
                <p className="stamp">{c.film}</p>
                <div className={s.lens}>
                  <i />
                </div>
                <h2>{c.pose}</h2>
                <p>{c.instructions}</p>
              </div>
              <div className={s.plate}>
                <Studs />
                <button className={s.start} onClick={start}>
                  {c.start}
                </button>
              </div>
            </div>
          </div>
          <Bulbs />
        </div>
        <footer className={s.foot} inert={opening}>
          <Studs />
          {tools}
          <small>{c.privacy}</small>
          {children}
        </footer>
      </section>
    </main>
  )
}
export function Bar({ back, tools }: { back: () => void; tools?: ReactNode }) {
  return (
    <header className="bar">
      <button onClick={back}>{c.back}</button>
      <span className="miniLogo">
        <img src={brand.logo} alt={brand.name} />
      </span>
      {tools ?? <span style={{ width: 71 }} />}
    </header>
  )
}
export function FormatPreview({ id }: { id: LayoutId }) {
  const { width, height, slots } = layouts[id]
  return (
    <svg aria-hidden="true" viewBox={'0 0 ' + width + ' ' + height} className={s.paper}>
      <rect width={width} height={height} fill="#16191d" />
      {slots.map(({ x, y, w, h }, i) => (
        <svg
          key={i}
          x={x}
          y={y}
          width={w}
          height={h}
          viewBox="0 0 600 500"
          preserveAspectRatio="xMidYMid slice"
        >
          <rect width="600" height="500" fill={i % 2 ? '#bcae9b' : '#dbceba'} />
          <g fill="#a59a8b">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
              <path key={n} d={'M' + 80 * n + ' 0l15 500h32L' + (80 * n + 24) + ' 0Z'} />
            ))}
          </g>
          <g fill="#38322f" transform={i % 2 ? 'translate(600 0) scale(-1 1)' : ''}>
            <path d="M38 500Q50 400 158 370L165 302Q51 111 205 76Q324 43 298 203L314 234L295 244Q300 299 251 298L255 358Q330 411 346 500Z" />
            <path d="M236 500Q242 401 333 346L361 315L329 310L318 274L303 266L325 228Q327 99 448 132Q517 153 494 247Q529 262 498 300L543 394L495 372Q544 417 568 500Z" />
            <circle cx="478" cy="143" r="57" />
          </g>
        </svg>
      ))}
    </svg>
  )
}
export function Formats({
  back,
  choose,
  active,
}: {
  back: () => void
  choose: (id: LayoutId) => void
  active: LayoutId
}) {
  return (
    <main className="page">
      <Bar back={back} />
      <section className={s.board}>
        <Studs />
        <h1>{c.choose}</h1>
        <div className={s.formats}>
          {layoutIds.map((id) => (
            <button
              key={id}
              className={s.entry}
              aria-label={c.layout[id]}
              aria-pressed={active === id}
              onClick={() => choose(id)}
            >
              <span className={s.sample}>
                <FormatPreview id={id} />
              </span>
              <span className={s.name}>
                {c.layout[id]}
                <small>{c.count(layouts[id].slots.length)}</small>
              </span>
              <span className={s.dots} />
              <span className={s.price}>{c.free}</span>
            </button>
          ))}
        </div>
        <p className="stamp" role="status">
          {c.chosen} · {layouts[active].width} × {layouts[active].height} ·{' '}
          {c.count(layouts[active].slots.length)}
        </p>
      </section>
    </main>
  )
}
