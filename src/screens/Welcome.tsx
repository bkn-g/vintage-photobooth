import type { CSSProperties, ReactNode } from 'react'
import { Camera, LockKeyhole, ChevronLeft } from 'lucide-react'
import { brand } from '../brand'
import { mn } from '../i18n/mn'
import { layouts, layoutIds, type LayoutId } from '../canvas/layouts'
import s from './Welcome.module.css'
export function Welcome({
  begin,
  tools,
  children,
}: {
  begin: () => void
  tools?: ReactNode
  children?: ReactNode
}) {
  return (
    <main className={s.stage}>
      <div className={s.fabric} />
      <div className={s.top}>{tools}</div>
      <div className={s.inner}>
        <div className={s.sign}>
          {[11, 11, 4, 4].map((n, i) => (
            <div key={i} className={s.bulbs}>
              {Array.from({ length: n }, (_, j) => (
                <i key={j} />
              ))}
            </div>
          ))}
          <div className={s.face}>
            <img className={s.camera} src={brand.logo} alt="" />
            <h1 className={s.word}>{brand.name}</h1>
            <p className={s.tag}>{brand.tagline}</p>
          </div>
        </div>
        <button className={s.start} onClick={begin}>
          <Camera size={26} />
          {mn.start}
        </button>
      </div>
      {children}
      <p className={s.privacy}>
        <LockKeyhole size={17} />
        {mn.privacy}
      </p>
    </main>
  )
}
export function Bar({ back, tools }: { back: () => void; tools?: ReactNode }) {
  return (
    <header className="bar">
      <button className="round outline" aria-label={mn.back} onClick={back}>
        <ChevronLeft />
      </button>
      <span className="miniLogo">
        <img src={brand.logo} alt="" />
        {brand.name}
      </span>
      {tools ?? <span style={{ width: 46 }} />}
    </header>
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
      <section className="center">
        <h1>{mn.choose}</h1>
        <div className={s.formats}>
          {layoutIds.map((id, index) => {
            const { width, height, slots } = layouts[id]
            const sky = ['#f3a17a', '#80bfb2', '#f7c654', '#d38689'][index]
            return (
              <button
                key={id}
                className={s.card}
                aria-pressed={active === id}
                onClick={() => choose(id)}
              >
                <svg
                  aria-hidden="true"
                  viewBox={'0 0 ' + width + ' ' + height}
                  className={s.paper}
                  style={{ '--ratio': width / height } as CSSProperties}
                >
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
                      <rect width="600" height="500" fill={i % 2 ? '#f7d6a0' : sky} />
                      <circle cx={i % 2 ? 225 : 374} cy="180" r="86" fill="#fff5cf" />
                      <path
                        fill={i % 2 ? sky : '#93514a'}
                        d="M0 410 170 160 290 310 400 218 600 390V500H0Z"
                      />
                      <path
                        fill={i % 2 ? '#6e2630' : '#16494b'}
                        d="M0 270Q150 310 320 390L600 240V500H0Z"
                      />
                    </svg>
                  ))}
                  <image
                    href={brand.logo}
                    x="516"
                    y={height - (height === 3600 ? 286 : 211)}
                    width="168"
                    height="168"
                  />
                </svg>
                <span>{mn.layout[id]}</span>
              </button>
            )
          })}
        </div>
        <p className="muted" role="status">
          {mn.chosen} · {layouts[active].width} × {layouts[active].height} ·{' '}
          {mn.count(layouts[active].slots.length)}
        </p>
      </section>
    </main>
  )
}
