import { useEffect, useState } from 'react'
import { gsap, useGSAP } from '../lib/motion'
import { reducedMotion } from '../three/quality'
import { useStage } from '../three/stage'

type Row = { text: string; x: number; y: number; size: number; anchor?: 'start' | 'middle' | 'end'; look: 'solid' | 'outline' | 'image'; fit: number }
type Layout = { w: number; h: number; line: string; over: [number, number, number, number][]; stroke: number; rows: Row[] }

/** One line enters left, folds through the words and leaves right. `over` lists where it passes in front. */
const WIDE: Layout = {
  w: 1600, h: 900, stroke: 9,
  line: 'M-60 470 L150 120 L330 560 L520 90 L700 690 L890 230 L1050 820 L1240 200 L1400 720 L1660 300',
  over: [[-60, 0, 330, 400], [430, 330, 260, 280], [800, 330, 190, 290], [1130, 0, 220, 400], [1300, 590, 360, 310]],
  rows: [
    { text: 'SCENT IS YOUR', x: 70, y: 278, size: 178, look: 'solid', fit: 1290 },
    { text: 'UNSEEN', x: 1530, y: 566, size: 330, anchor: 'end', look: 'outline', fit: 1290 },
    { text: 'SIGNATURE.', x: 70, y: 822, size: 262, look: 'image', fit: 1460 },
  ],
}
const TALL: Layout = {
  w: 700, h: 1200, stroke: 7,
  line: 'M-40 330 L120 110 L270 470 L430 200 L560 640 L380 830 L250 560 L110 960 L330 1120 L520 800 L760 1080',
  over: [[-40, 0, 240, 300], [340, 330, 260, 260], [60, 640, 230, 260], [420, 860, 320, 300]],
  rows: [
    { text: 'SCENT', x: 40, y: 300, size: 200, look: 'solid', fit: 560 },
    { text: 'IS YOUR', x: 660, y: 480, size: 150, anchor: 'end', look: 'solid', fit: 520 },
    { text: 'UNSEEN', x: 40, y: 740, size: 200, look: 'outline', fit: 620 },
    { text: 'SIGNATURE.', x: 40, y: 930, size: 150, look: 'image', fit: 620 },
  ],
}

const useTall = () => {
  const query = '(max-aspect-ratio: 9/10)'
  const [tall, setTall] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const m = matchMedia(query)
    const f = () => setTall(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return tall
}

const Text = ({ row, ...rest }: { row: Row } & React.SVGProps<SVGTextElement>) => (
  <text x={row.x} y={row.y} fontSize={row.size} textAnchor={row.anchor} textLength={row.fit} lengthAdjust="spacingAndGlyphs" {...rest}>{row.text}</text>
)

export const Statement = () => {
  const root = useStage<HTMLElement>('statement')
  const tall = useTall()
  const l = tall ? TALL : WIDE

  useGSAP(() => {
    if (reducedMotion()) return
    const paths = gsap.utils.toArray<SVGPathElement>('.zig', root.current)
    const length = paths[0].getTotalLength()
    gsap.set(paths, { strokeDasharray: length, strokeDashoffset: length })
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 'top 60%', end: 'bottom bottom', scrub: 0.5 } })
    tl.to(paths, { strokeDashoffset: 0, duration: 1 }, 0)
      // Rows arrive from alternate sides and meet on the line.
      .fromTo('.st-row', { x: (i: number) => (i % 2 ? 1.05 : -1.05) * l.w }, { x: 0, duration: 0.42, stagger: 0.14, ease: 'power2.out' }, 0)
      .fromTo('.statement-image', { attr: { y: -l.h * 0.25 } }, { attr: { y: 0 }, duration: 1 }, 0)
      .fromTo('.drift-a', { xPercent: 0 }, { xPercent: -30, duration: 1 }, 0)
      .fromTo('.drift-b', { xPercent: -30 }, { xPercent: 0, duration: 1 }, 0)
      .to({}, { duration: 0.15 })
  }, { scope: root, dependencies: [tall], revertOnUpdate: true })

  return (
    <section ref={root} className="stage statement" data-ink="light" aria-labelledby="statement-title">
      <div className="frame">
        <h2 id="statement-title" className="sr-only">Scent is your unseen signature.</h2>
        <div className="drift" aria-hidden="true">
          <p className="drift-a">Define your presence. Be remembered. Define your presence. Be remembered.</p>
          <p className="drift-b">Without saying a word. Without saying a word. Without saying a word.</p>
        </div>
        <svg viewBox={`0 0 ${l.w} ${l.h}`} aria-hidden="true" key={tall ? 'tall' : 'wide'}>
          <defs>
            <clipPath id="st-over">{l.over.map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} />)}</clipPath>
            <clipPath id="st-image">{l.rows.filter((r) => r.look === 'image').map((r) => <Text key={r.text} row={r} />)}</clipPath>
            {/* Overlapping contours inside the font would show in a plain stroke, so the outline is cut as a mask. */}
            <mask id="st-outline" maskUnits="userSpaceOnUse" x={0} y={0} width={l.w} height={l.h}>
              {l.rows.filter((r) => r.look === 'outline').map((r) => <Text key={r.text} row={r} className="st-cut" />)}
            </mask>
          </defs>
          <path className="zig zig-under" d={l.line} strokeWidth={l.stroke} />
          {l.rows.map((r) => (
            <g key={r.text} className="st-row">
              {r.look === 'image' ? (
                <g clipPath="url(#st-image)">
                  <rect width={l.w} height={l.h} className="st-solid" />
                  <image className="statement-image" href="/notes/musk.webp" x={0} y={0} width={l.w} height={l.h * 1.25} preserveAspectRatio="xMidYMid slice" />
                </g>
              ) : r.look === 'outline' ? <rect width={l.w} height={l.h} className="st-gilt" mask="url(#st-outline)" /> : <Text row={r} className="st-solid" />}
            </g>
          ))}
          <g clipPath="url(#st-over)"><path className="zig zig-over" d={l.line} strokeWidth={l.stroke} /></g>
        </svg>
      </div>
    </section>
  )
}
