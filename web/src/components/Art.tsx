import type { Throw } from '../lib/draw'
import { zhNumber } from '../lib/draw'

const LEAN = [-14, -10, -7, -3, 1, 5, 8, 13, -12, 10, -5, 3]

/** The bamboo cup with its sticks. While it shakes, one stick climbs out. */
export function Cup({ shaking }: { shaking: boolean }) {
  return (
    <svg viewBox="0 0 200 250" aria-hidden="true" className={`mx-auto h-[min(15.5rem,34svh)] w-auto origin-bottom ${shaking ? 'animate-rattle motion-reduce:animate-none' : ''}`}>
      <ellipse cx="100" cy="238" rx="58" ry="8" className="fill-line" />
      <ellipse cx="100" cy="112" rx="46" ry="12" className="fill-wood-deep" />
      {LEAN.map((lean, i) => (
        <g key={lean} transform={`rotate(${lean} 100 232)`}>
          <g className={shaking && i === 5 ? 'animate-climb motion-reduce:animate-none' : ''}>
            <rect x={94 + ((i * 5) % 9)} y={22 + ((i * 11) % 23)} width="6" height="150" rx="2" className="fill-bamboo stroke-bamboo-deep" strokeWidth="1" />
            <rect x={94 + ((i * 5) % 9)} y={22 + ((i * 11) % 23)} width="6" height="12" rx="2" className="fill-lacquer" />
          </g>
        </g>
      ))}
      {/* The front of the tube, a length of old bamboo with its two joints. */}
      <path d="M54 112a46 12 0 0 0 92 0v112a46 12 0 0 1-92 0z" className="fill-wood" />
      <path d="M126 122q12-3 20-10v112q-8 7-20 10z" className="fill-wood-deep" opacity="0.45" />
      <path d="M54 112a46 12 0 0 0 92 0M54 134a46 12 0 0 0 92 0M54 212a46 12 0 0 0 92 0" fill="none" className="stroke-wood-deep" strokeWidth="3" />
      <path d="M100 146l31 32-31 32-31-32z" className="fill-lacquer stroke-gold" strokeWidth="2" />
      <text x="100" y="188" textAnchor="middle" className="fill-gold font-zh text-[28px]">
        籤
      </text>
    </svg>
  )
}

/** A stick laid across the page with its number painted on it. */
export function Stick({ n }: { n: number }) {
  return (
    <div role="img" aria-label={`Stick number ${n}`} className="mx-auto flex h-16 w-full max-w-sm animate-fall items-center overflow-hidden rounded-lg border-2 border-bamboo-deep bg-bamboo motion-reduce:animate-none">
      <span className="h-full w-10 shrink-0 bg-lacquer" />
      <span lang="zh-Hant" className="flex-1 text-center font-zh text-2xl font-bold tracking-widest text-slip-ink">
        第{zhNumber(n)}籤
      </span>
    </div>
  )
}

/** One crescent block. The flat side is pale with a grain, the round side is red. */
function Block({ flat, mirror, airborne }: { flat: boolean; mirror: boolean; airborne: boolean }) {
  return (
    <span className={`block ${airborne ? 'animate-toss motion-reduce:animate-none' : ''}`}>
      <svg viewBox="0 0 90 150" aria-hidden="true" className={`h-[112px] w-auto short:h-[84px] ${mirror ? '-scale-x-100 rotate-12' : '-rotate-6'}`}>
        <path d="M72 6C26 10 4 42 6 78c2 38 28 66 68 66 6 0 7-6 2-9-20-12-30-32-30-60s10-46 30-60c5-4 3-9-4-9z" strokeWidth="3" className={flat ? 'fill-bamboo stroke-bamboo-deep' : 'fill-lacquer stroke-lacquer-deep'} />
        {flat ? (
          <path d="M52 22C28 38 18 60 20 84c2 20 10 34 24 46M44 40C34 54 30 68 32 84c1 12 4 22 10 32" fill="none" strokeWidth="2" className="stroke-bamboo-deep" />
        ) : (
          <path d="M44 28C26 42 18 60 20 84" fill="none" strokeWidth="8" strokeLinecap="round" className="stroke-lacquer-light" />
        )}
      </svg>
    </span>
  )
}

const SIDES: Record<Throw, [boolean, boolean]> = { yes: [true, false], laugh: [true, true], no: [false, false] }

export function Blocks({ result }: { result: Throw | null }) {
  const [a, b] = SIDES[result ?? 'yes']
  return (
    <div className="flex items-center justify-center gap-[16px] py-2">
      <Block flat={a} mirror={false} airborne={result === null} />
      <Block flat={b} mirror airborne={result === null} />
    </div>
  )
}
