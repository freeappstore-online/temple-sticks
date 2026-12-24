import { useToast } from '@freeappstore/sdk/ui'
import { type Dispatch, useCallback, useEffect, useRef, useState } from 'react'
import { Blocks, Cup, Stick } from '../components/Art'
import { CardView } from '../components/CardView'
import { cardFor } from '../data/cards'
import { type Action, type Draw as DrawState, pickFan, pickStick, STICKS, type Throw, throwBlocks, verdict } from '../lib/draw'
import { keep } from '../lib/kept'
import { usePrefs } from '../lib/prefs'
import { useShake } from '../lib/shake'
import { bell, clack, rattle } from '../lib/sound'
import { Button, Icon, ICONS, Screen, StepTitle } from '../ui'

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

const ANSWERS: Record<Throw, { title: string; text: string }> = {
  yes: { title: 'Yes, this is your stick', text: 'One flat side up, one round side up. The blocks agree.' },
  laugh: { title: 'The blocks are laughing', text: 'Two flat sides up. The answer is not clear yet, so throw them once more.' },
  no: { title: 'Not this one', text: 'Two round sides up. Put the stick back, hold your question in mind and draw another.' },
}

interface Props {
  draw: DrawState
  act: Dispatch<Action>
  go: (href: string) => void
}

export function Draw({ draw, act, go }: Props) {
  const prefs = usePrefs()
  const needed = prefs.three ? 3 : 1

  const shake = useCallback(() => act({ type: 'shake' }), [act])

  useEffect(() => {
    if (draw.phase !== 'shaking') return
    const ms = calm() ? 500 : 1700
    if (prefs.sound) rattle(ms - 200)
    navigator.vibrate?.([40, 60, 40, 60, 40])
    const timer = setTimeout(() => act({ type: 'take', n: pickStick() }), ms)
    return () => clearTimeout(timer)
    // The shake runs once per phase, whatever happens to the sound setting meanwhile.
  }, [draw.phase, act])

  useEffect(() => {
    if (draw.phase !== 'throwing') return
    const timer = setTimeout(() => {
      if (prefs.sound) clack()
      act({ type: 'land', result: throwBlocks() })
    }, calm() ? 200 : 900)
    return () => clearTimeout(timer)
  }, [draw.phase, act])

  const card = cardFor(draw.n)

  return (
    <Screen title="Draw a temple stick">
      {draw.phase === 'ask' ? <Ask draw={draw} act={act} onShake={shake} /> : null}

      {draw.phase === 'shaking' ? (
        <>
          <StepTitle>Keep your question in mind</StepTitle>
          <Cup shaking />
          <p className="m-0 text-center text-base text-muted">One stick is working its way out.</p>
        </>
      ) : null}

      {draw.phase === 'choose' ? <Choose draw={draw} act={act} /> : null}

      {draw.phase === 'stick' ? (
        <>
          <StepTitle>You drew stick {draw.n}</StepTitle>
          <Stick n={draw.n} />
          {prefs.blocks ? (
            <>
              <p className="m-0 text-center text-base leading-relaxed">
                In the temple you now ask if this is really your stick. You throw two moon blocks and see how they land.
              </p>
              <Button look="main" onClick={() => act({ type: 'throw' })}>
                Throw the moon blocks
              </Button>
            </>
          ) : (
            <Button look="main" onClick={() => act({ type: 'cabinet' })}>
              Go to the card cabinet
            </Button>
          )}
        </>
      ) : null}

      {draw.phase === 'throwing' ? (
        <>
          <StepTitle>Is stick {draw.n} mine?</StepTitle>
          <Blocks result={null} />
        </>
      ) : null}

      {draw.phase === 'answer' && draw.last ? <Answer draw={draw} act={act} needed={needed} /> : null}

      {draw.phase === 'cabinet' ? (
        <Cabinet
          n={draw.n}
          onOpen={() => {
            if (prefs.sound) bell()
            act({ type: 'open' })
          }}
        />
      ) : null}

      {draw.phase === 'card' && card ? (
        <>
          <StepTitle>{draw.question.trim() ? `“${draw.question.trim()}”` : `Your card is number ${card.n}`}</StepTitle>
          <CardView card={card} actions={<KeepButton n={card.n} question={draw.question} go={go} />} />
          <Button onClick={() => act({ type: 'restart' })}>Ask about something else</Button>
          <p className="m-0 text-center text-sm text-muted">One question, one stick. Sit with this one before you ask again.</p>
        </>
      ) : null}
    </Screen>
  )
}

function Ask({ draw, act, onShake }: { draw: DrawState; act: Dispatch<Action>; onShake: () => void }) {
  const toast = useToast()
  const { ready, ask } = useShake(true, onShake)
  return (
    <>
      <StepTitle focus={false}>What would you like advice on?</StepTitle>
      <button type="button" tabIndex={-1} aria-hidden="true" onClick={onShake} className="mx-auto cursor-pointer border-0 bg-transparent p-0">
        <Cup shaking={false} />
      </button>
      <label className="flex flex-col gap-1 text-base font-bold">
        Your question, if you want to write it
        <input
          type="text"
          value={draw.question}
          maxLength={140}
          autoComplete="off"
          onChange={(event) => act({ type: 'question', text: event.target.value })}
          placeholder="Should I say yes to the new job?"
          className="min-h-12 w-full rounded-xl border border-line-strong bg-paper px-3 font-normal text-ink placeholder:text-muted"
        />
        <span className="text-sm font-normal text-muted">Only you see this. It is saved on this device if you keep the card.</span>
      </label>
      <div className="flex flex-col gap-2">
        <Button look="main" onClick={onShake}>
          Shake the cup
        </Button>
        <Button onClick={() => act({ type: 'spread', fan: pickFan() })}>Choose a stick myself</Button>
        {ready ? <p className="m-0 text-center text-sm text-muted">You can also shake your phone.</p> : null}
        {ask ? (
          <Button
            onClick={async () => {
              const ok = await ask()
              toast.show(ok ? 'Now give your phone a good shake.' : 'Shaking is off. The button works just as well.', { variant: 'info' })
            }}
          >
            Let me shake my phone
          </Button>
        ) : null}
      </div>
    </>
  )
}

function Choose({ draw, act }: { draw: DrawState; act: Dispatch<Action> }) {
  return (
    <>
      <StepTitle>Take the stick that calls to you</StepTitle>
      <p className="m-0 text-center text-base text-muted">Twelve of the sixty lie face down.</p>
      <div className="mx-auto grid w-full max-w-[448px] grid-cols-6 gap-y-4 short:max-w-none short:grid-cols-12">
        {draw.fan.map((n, i) => (
          <button
            key={n}
            type="button"
            aria-label={`Face-down stick ${i + 1} of ${draw.fan.length}`}
            onClick={() => act({ type: 'take', n })}
            className="group flex h-[160px] min-w-0 cursor-pointer items-stretch justify-center border-0 bg-transparent p-0"
          >
            <span className="flex w-[22px] flex-col overflow-hidden rounded-md border border-bamboo-deep bg-bamboo transition-transform group-hover:-translate-y-2 group-focus-visible:-translate-y-2 motion-reduce:transition-none">
              <span className="h-[28px] bg-lacquer" />
            </span>
          </button>
        ))}
      </div>
      <Button onClick={() => act({ type: 'spread', fan: pickFan() })}>Mix them again</Button>
    </>
  )
}

function Answer({ draw, act, needed }: { draw: DrawState; act: Dispatch<Action>; needed: number }) {
  const last = draw.last!
  const next = verdict(draw, needed)
  const answer = ANSWERS[last]
  const counting = last === 'yes' && next === 'again'
  return (
    <>
      <StepTitle>{counting ? `Yes, ${draw.yeses} of ${needed}` : answer.title}</StepTitle>
      <Blocks result={last} />
      <p className="m-0 text-center text-base leading-relaxed">
        {counting ? 'One flat side up, one round side up. Throw again to be sure.' : answer.text}
      </p>
      {next === 'confirmed' ? (
        <Button look="main" onClick={() => act({ type: 'cabinet' })}>
          Go to the card cabinet
        </Button>
      ) : next === 'again' ? (
        <Button look="main" onClick={() => act({ type: 'throw' })}>
          Throw again
        </Button>
      ) : (
        <Button look="main" onClick={() => act({ type: 'shake' })}>
          Put it back and draw again
        </Button>
      )}
    </>
  )
}

function Cabinet({ n, onOpen }: { n: number; onOpen: () => void }) {
  const [wrong, setWrong] = useState(0)
  const mine = useRef<HTMLButtonElement>(null)
  // Start at the lit drawer, so nobody has to scroll or tab through sixty to find it.
  useEffect(() => {
    mine.current?.focus({ preventScroll: true })
    mine.current?.scrollIntoView({ block: 'center' })
  }, [])
  return (
    <>
      <StepTitle focus={false}>Open drawer {n}</StepTitle>
      <p role="status" className="m-0 text-center text-base text-muted">
        {wrong ? `That is drawer ${wrong}. Yours is ${n}, the one lit up.` : 'Every stick has its own drawer, and your card is inside.'}
      </p>
      <div className="grid grid-cols-6 gap-[3px] rounded-lg border-2 border-lacquer-deep bg-lacquer-deep sm:grid-cols-10">
        {Array.from({ length: STICKS }, (_, i) => i + 1).map((d) => (
          <button
            key={d}
            type="button"
            ref={d === n ? mine : undefined}
            aria-label={d === n ? `Drawer ${d}, your card is inside` : `Drawer ${d}`}
            onClick={() => (d === n ? onOpen() : setWrong(d))}
            className={`flex min-h-11 min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-sm border-0 p-0 text-sm font-bold ${d === n ? 'animate-glow bg-gold text-slip-ink motion-reduce:animate-none' : 'bg-lacquer text-on-lacquer'}`}
          >
            {d}
            <span className={`size-1.5 rounded-full ${d === n ? 'bg-slip-ink' : 'bg-gold'}`} />
          </button>
        ))}
      </div>
    </>
  )
}

function KeepButton({ n, question, go }: { n: number; question: string; go: (href: string) => void }) {
  const toast = useToast()
  const [kept, setKept] = useState(false)
  if (kept) return <Button onClick={() => go('/kept')}>See my cards</Button>
  return (
    <Button
      look="main"
      onClick={() => {
        const { saved } = keep(n, question)
        setKept(true)
        if (saved) toast.show('Kept in My cards.', { variant: 'success' })
        else toast.show('This browser would not save it, so it will be gone when you leave.', { variant: 'error' })
      }}
    >
      <Icon d={ICONS.kept} className="size-5" /> Keep this card
    </Button>
  )
}
