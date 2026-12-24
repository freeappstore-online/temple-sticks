import { EmptyState, SearchInput } from '@freeappstore/sdk/ui'
import { CardView, MOODS } from '../components/CardView'
import { CARDS, cardFor } from '../data/cards'
import { Button, Icon, ICONS, Screen } from '../ui'

export function Cards({ go, filter, setFilter }: { go: (href: string) => void; filter: string; setFilter: (text: string) => void }) {
  const words = filter.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const found = CARDS.filter((card) => {
    const text = `${card.n} ${card.title} ${MOODS[card.mood]} ${card.en.join(' ')} ${card.zh.join('')} ${card.words}`.toLowerCase()
    return words.every((word) => (/^\d+$/.test(word) ? card.n === Number(word) : text.includes(word)))
  })
  return (
    <Screen title="All sixty cards" wide>
      <SearchInput value={filter} onChange={setFilter} placeholder="Find a card by number or word" />
      <p role="status" className="sr-only">
        {found.length} cards
      </p>
      {found.length ? (
        <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
          {found.map((card) => (
            <li key={card.n}>
              <a
                href={`/cards/${card.n}`}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                  event.preventDefault()
                  go(`/cards/${card.n}`)
                }}
                className="flex min-h-14 items-center gap-3 rounded-xl border border-line bg-panel px-3 py-2 text-ink no-underline hover:border-line-strong"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-lacquer text-base font-bold text-on-lacquer">{card.n}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-bold">{card.title}</span>
                  <span className="block text-sm text-muted">{MOODS[card.mood]}</span>
                </span>
                <Icon d={ICONS.next} className="size-5 text-muted" />
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="No card matches" message="Try another word, or a number from 1 to 60." action={<Button onClick={() => setFilter('')}>Show all sixty</Button>} />
      )}
    </Screen>
  )
}

export function OneCard({ n, go }: { n: number; go: (href: string) => void }) {
  const card = cardFor(n)
  if (!card) {
    return (
      <Screen title="Card not found">
        <EmptyState title="There is no such card" message="The sticks run from 1 to 60." action={<Button onClick={() => go('/cards')}>See all sixty</Button>} />
      </Screen>
    )
  }
  const before = n > 1 ? n - 1 : CARDS.length
  const after = n < CARDS.length ? n + 1 : 1
  return (
    <Screen title={`Card ${n}: ${card.title}`}>
      <CardView card={card} actions={<Button look="main" onClick={() => go('/')}>Draw my own stick</Button>} />
      <div className="flex justify-between gap-2">
        <Button onClick={() => go(`/cards/${before}`)} aria-label={`Card ${before}`}>
          <Icon d={ICONS.back} className="size-5" /> {before}
        </Button>
        <Button onClick={() => go(`/cards/${after}`)} aria-label={`Card ${after}`}>
          {after} <Icon d={ICONS.next} className="size-5" />
        </Button>
      </div>
    </Screen>
  )
}
