import { describe, expect, it } from 'vitest'
import { CARDS } from '../data/cards'
import { FAN, pickFan, pickStick, START, step, STICKS, throwBlocks, verdict, zhNumber } from './draw'

describe('the cards', () => {
  it('has sixty, in order, each complete', () => {
    expect(CARDS).toHaveLength(STICKS)
    CARDS.forEach((card, i) => {
      expect(card.n).toBe(i + 1)
      expect(card.zh.map((line) => [...line].length)).toEqual([7, 7, 7, 7])
      expect(card.pinyin.map((line) => line.split(' ').length)).toEqual([7, 7, 7, 7])
      expect(card.en).toHaveLength(4)
      expect(card.words.length).toBeGreaterThan(60)
      expect(card.step.length).toBeGreaterThan(15)
    })
  })
  it('names all sixty steps of the cycle once', () => {
    expect(new Set(CARDS.map((card) => card.cycle)).size).toBe(60)
    expect(new Set(CARDS.map((card) => card.title)).size).toBe(60)
  })
})

describe('drawing', () => {
  it('can reach every stick and nothing else', () => {
    expect(pickStick(() => 0)).toBe(1)
    expect(pickStick(() => 1 - 2 ** -32)).toBe(60)
    const seen = new Set(Array.from({ length: 6000 }, () => pickStick()))
    expect(seen.size).toBe(60)
  })
  it('lays out different sticks each time', () => {
    const fan = pickFan()
    expect(new Set(fan).size).toBe(FAN)
    expect(fan.every((n) => n >= 1 && n <= 60)).toBe(true)
  })
  it('says yes about half the time', () => {
    const count = { yes: 0, laugh: 0, no: 0 }
    for (let i = 0; i < 20000; i++) count[throwBlocks()]++
    expect(count.yes / 20000).toBeCloseTo(0.5, 1)
    expect(count.no / 20000).toBeCloseTo(0.25, 1)
  })
  it('walks from question to card', () => {
    let s = step(START, { type: 'question', text: 'Move?' })
    s = step(s, { type: 'shake' })
    s = step(s, { type: 'take', n: 27 })
    s = step(s, { type: 'throw' })
    s = step(s, { type: 'land', result: 'laugh' })
    expect(verdict(s, 1)).toBe('again')
    s = step(step(s, { type: 'throw' }), { type: 'land', result: 'yes' })
    expect(verdict(s, 1)).toBe('confirmed')
    expect(verdict(s, 3)).toBe('again')
    s = step(step(s, { type: 'cabinet' }), { type: 'open' })
    expect(s).toMatchObject({ phase: 'card', n: 27, question: 'Move?' })
  })
  it('drops the stick after a no', () => {
    const no = { ...START, phase: 'answer' as const, n: 5, yeses: 2, last: 'no' as const }
    expect(verdict(no, 3)).toBe('redraw')
    expect(step(no, { type: 'shake' })).toMatchObject({ n: 0, yeses: 0 })
  })
})

it('writes numbers the way sticks do', () => {
  expect([1, 10, 11, 20, 27, 60].map(zhNumber)).toEqual(['一', '十', '十一', '二十', '二十七', '六十'])
})
