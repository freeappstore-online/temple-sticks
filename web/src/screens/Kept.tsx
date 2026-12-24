import { ConfirmDialog, EmptyState } from '@freeappstore/sdk/ui'
import { useState } from 'react'
import { MOODS } from '../components/CardView'
import { cardFor } from '../data/cards'
import { letGo, setNote, useKept } from '../lib/kept'
import { Button, Icon, ICONS, Screen } from '../ui'

const day = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'long', year: 'numeric' })

export function Kept({ go }: { go: (href: string) => void }) {
  const { value } = useKept()
  const [leaving, setLeaving] = useState<string | null>(null)
  if (!value.length) {
    return (
      <Screen title="My cards">
        <EmptyState title="No cards kept yet" message="When a card speaks to you, keep it. You can come back later and write down how things turned out." action={<Button look="main" onClick={() => go('/')}>Draw a stick</Button>} />
      </Screen>
    )
  }
  return (
    <Screen title="My cards">
      <ul className="m-0 flex list-none flex-col gap-4 p-0">
        {value.map((item) => {
          const card = cardFor(item.n)!
          return (
            <li key={item.id} className="flex flex-col gap-3 rounded-xl border border-line bg-panel p-4">
              <div>
                <p className="m-0 text-sm text-muted">{day.format(item.at)}</p>
                {item.question ? <p className="m-0 mt-1 text-base font-bold">“{item.question}”</p> : null}
              </div>
              <div>
                <h2 className="m-0 text-xl leading-tight font-bold">{card.title}</h2>
                <p className="m-0 text-sm text-muted">
                  Stick {card.n}. {MOODS[card.mood]}.
                </p>
                <p className="m-0 mt-2 text-base leading-relaxed">{card.words}</p>
              </div>
              <label className="flex flex-col gap-1 text-sm font-bold">
                How did it turn out?
                <textarea
                  rows={2}
                  maxLength={1000}
                  value={item.note}
                  onChange={(event) => setNote(item.id, event.target.value)}
                  className="w-full resize-y rounded-xl border border-line-strong bg-paper px-3 py-2 font-normal text-ink"
                />
              </label>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => go(`/cards/${card.n}`)}>Open the card</Button>
                <Button onClick={() => setLeaving(item.id)}>
                  <Icon d={ICONS.bin} className="size-5" /> Remove
                </Button>
              </div>
            </li>
          )
        })}
      </ul>
      <ConfirmDialog
        open={leaving !== null}
        title="Remove this card?"
        message="Your question and your note go with it."
        confirmLabel="Remove"
        variant="danger"
        onCancel={() => setLeaving(null)}
        onConfirm={() => {
          if (leaving) letGo(leaving)
          setLeaving(null)
        }}
      />
    </Screen>
  )
}
