/** The ritual as plain rules, with no screen in it, so it can be tested alone. */
export const STICKS = 60
export const FAN = 12

export type Throw = 'yes' | 'laugh' | 'no'
export type Phase = 'ask' | 'shaking' | 'choose' | 'stick' | 'throwing' | 'answer' | 'cabinet' | 'card'

export interface Draw {
  phase: Phase
  question: string
  /** Sticks lying face down when the person picks one by hand. */
  fan: number[]
  /** The stick in hand, 0 when there is none. */
  n: number
  last: Throw | null
  yeses: number
}

export const START: Draw = { phase: 'ask', question: '', fan: [], n: 0, last: null, yeses: 0 }

export type Rand = () => number

/** Uniform in [0, 1) from the browser's own random source. */
export const random: Rand = () => crypto.getRandomValues(new Uint32Array(1))[0]! / 2 ** 32

export const pickStick = (rand: Rand = random) => 1 + Math.floor(rand() * STICKS)

/** Fisher-Yates over all sixty sticks, then the first few. */
export function pickFan(rand: Rand = random): number[] {
  const all = Array.from({ length: STICKS }, (_, i) => i + 1)
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    const held = all[i]!
    all[i] = all[j]!
    all[j] = held
  }
  return all.slice(0, FAN)
}

/** Two blocks, each landing flat or round side up. Unlike sides mean yes. */
export function throwBlocks(rand: Rand = random): Throw {
  const a = rand() < 0.5
  const b = rand() < 0.5
  if (a !== b) return 'yes'
  return a ? 'laugh' : 'no'
}

export type Action =
  | { type: 'question'; text: string }
  | { type: 'shake' }
  | { type: 'spread'; fan: number[] }
  | { type: 'take'; n: number }
  | { type: 'throw' }
  | { type: 'land'; result: Throw }
  | { type: 'cabinet' }
  | { type: 'open' }
  | { type: 'back' }
  | { type: 'restart' }

export function step(s: Draw, a: Action): Draw {
  switch (a.type) {
    case 'question':
      return { ...s, question: a.text }
    case 'shake':
      return { ...s, phase: 'shaking', n: 0, last: null, yeses: 0, fan: [] }
    case 'spread':
      return { ...s, phase: 'choose', n: 0, last: null, yeses: 0, fan: a.fan }
    case 'take':
      return s.phase === 'shaking' || s.phase === 'choose' ? { ...s, phase: 'stick', n: a.n } : s
    case 'throw':
      return s.phase === 'stick' || s.phase === 'answer' ? { ...s, phase: 'throwing', last: null } : s
    case 'land':
      return s.phase === 'throwing'
        ? { ...s, phase: 'answer', last: a.result, yeses: s.yeses + (a.result === 'yes' ? 1 : 0) }
        : s
    case 'cabinet':
      return s.n ? { ...s, phase: 'cabinet' } : s
    case 'open':
      return s.n ? { ...s, phase: 'card' } : s
    case 'back':
      return { ...START, question: s.question }
    case 'restart':
      return START
  }
}

/** What the person may do once the blocks have landed. */
export function verdict(s: Draw, needed: number): 'confirmed' | 'again' | 'redraw' {
  if (s.last === 'no') return 'redraw'
  if (s.last === 'yes' && s.yeses >= needed) return 'confirmed'
  return 'again'
}

const DIGITS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九']

/** 27 becomes 二十七, the way it is painted on a stick. */
export function zhNumber(n: number): string {
  if (n < 10) return DIGITS[n]!
  const tens = Math.floor(n / 10)
  return (tens > 1 ? DIGITS[tens]! : '') + '十' + DIGITS[n % 10]!
}
