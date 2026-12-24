import { useToast } from '@freeappstore/sdk/ui'
import { type ReactNode, useEffect } from 'react'
import type { Card, Mood } from '../data/cards'
import { zhNumber } from '../lib/draw'
import { usePrefs } from '../lib/prefs'
import { Button, Icon, ICONS } from '../ui'

export const MOODS: Record<Mood, string> = { go: 'Go ahead', wait: 'Give it time', care: 'Go carefully', rest: 'Be at ease' }

/** The paper slip from the drawer: the old verse, set the old way, right to left. */
function Slip({ card }: { card: Card }) {
  return (
    <div className="mx-auto w-full max-w-sm animate-sdk-slide-up rounded-md border-2 border-slip-line bg-slip p-2 text-slip-ink shadow-lg motion-reduce:animate-none">
      <div className="flex flex-col items-center gap-3 border border-slip-line px-3 py-4">
        <p lang="zh-Hant" className="m-0 text-center font-zh text-lg font-bold text-slip-line">
          第{zhNumber(card.n)}籤 {card.cycle}
        </p>
        <p lang="zh-Hant" className="m-0 font-zh text-[1.6rem] leading-[1.7] tracking-[0.12em] [writing-mode:vertical-rl]">
          {card.zh.map((line) => (
            <span key={line} className="block whitespace-nowrap">
              {line}
            </span>
          ))}
        </p>
      </div>
    </div>
  )
}

function useSpeech(card: Card) {
  const toast = useToast()
  const can = typeof speechSynthesis !== 'undefined'
  // Some browsers only fill the voice list after it has been asked for once.
  useEffect(() => {
    if (can) speechSynthesis.getVoices()
    return () => {
      if (can) speechSynthesis.cancel()
    }
  }, [can])
  if (!can) return null
  return () => {
    const voices = speechSynthesis.getVoices().filter((v) => /^(zh|cmn)/i.test(v.lang))
    const voice = voices.find((v) => /TW|Hant/i.test(v.lang)) ?? voices[0]
    if (!voice) {
      toast.show('This device has no Chinese voice to read the verse.', { variant: 'info' })
      return
    }
    speechSynthesis.cancel()
    const speech = new SpeechSynthesisUtterance(card.zh.join('，'))
    speech.voice = voice
    speech.lang = voice.lang
    speech.rate = 0.75
    speechSynthesis.speak(speech)
  }
}

function ShareButton({ card }: { card: Card }) {
  const toast = useToast()
  const share = async () => {
    const url = `${location.origin}/cards/${card.n}`
    const text = `Temple stick ${card.n}, ${card.title}: ${card.words}`
    try {
      if (navigator.share) {
        await navigator.share({ title: `Temple stick ${card.n}`, text, url })
      } else {
        await navigator.clipboard.writeText(`${text}\n${url}`)
        toast.show('Copied. Paste it anywhere.', { variant: 'success' })
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      toast.show('That could not be shared from this browser.', { variant: 'error' })
    }
  }
  return (
    <Button onClick={share}>
      <Icon d={ICONS.share} className="size-5" /> Share
    </Button>
  )
}

export function CardView({ card, actions }: { card: Card; actions?: ReactNode }) {
  const { pinyin } = usePrefs()
  const speak = useSpeech(card)
  return (
    <article className="flex flex-col gap-5">
      <Slip card={card} />
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="m-0 text-2xl leading-tight font-bold">{card.title}</h2>
          <span className="rounded-full bg-accent-soft px-3 py-1 text-sm font-bold text-accent-deep">{MOODS[card.mood]}</span>
        </div>
        <p className="m-0 text-lg leading-relaxed">{card.words}</p>
        <p className="m-0 border-l-4 border-gold pl-3 text-base leading-relaxed">
          <strong className="font-bold">One small step.</strong> {card.step}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {actions}
        <ShareButton card={card} />
      </div>
      <section className="flex flex-col gap-3 border-t border-line pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="m-0 text-lg font-bold">The verse, line by line</h3>
          {speak ? (
            <Button onClick={speak}>
              <Icon d={ICONS.sound} className="size-5" /> Listen
            </Button>
          ) : null}
        </div>
        <ol className="m-0 flex list-none flex-col gap-3 p-0">
          {card.zh.map((line, i) => (
            <li key={line}>
              <span lang="zh-Hant" className="block font-zh text-lg">
                {line}
              </span>
              {pinyin ? (
                <span lang="zh-Latn" className="block text-sm text-muted">
                  {card.pinyin[i]}
                </span>
              ) : null}
              <span className="block text-base leading-relaxed">{card.en[i]}</span>
            </li>
          ))}
        </ol>
        <p className="m-0 text-sm text-muted">The Chinese verse is traditional. The English, the wise words and the small step were written for this app.</p>
      </section>
    </article>
  )
}
