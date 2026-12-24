import { Blocks } from '../components/Art'
import { Button, Screen } from '../ui'

const STEPS: [string, string][] = [
  ['Greet and ask', 'You light incense, say who you are, and ask about one clear thing. You do not change the question halfway.'],
  ['Shake the cup', 'You tilt and shake the cup until a single stick falls out. If several fall, you put them back and start again. Some temples have you pull one by hand.'],
  ['Check with the moon blocks', 'You throw two crescent blocks to ask if this is the right stick. Many temples want three yes answers in a row.'],
  ['Find the card', 'You read the number on the stick and take the matching paper from a cabinet of small drawers.'],
  ['Read it', 'The paper holds a verse. You read it with your question in mind, or ask someone at the temple who knows the verses well.'],
]

const SOURCES: [string, string][] = [
  ['The sixty verses, copy used here', 'https://gods-birth.com/fortune-stick/'],
  ['The sixty verses, temple copy compared', 'https://0815temple.wixsite.com/home/blank-2'],
  ['How sticks are drawn in Taiwan', 'https://taiwanese-gods.pages.dev/en/culture/customs/fortune-sticks'],
  ['Kau cim, overview', 'https://en.wikipedia.org/wiki/Kau_cim'],
  ['Study of the sixty sticks, 2023 (Chinese)', 'https://libap.nhu.edu.tw:8081/Ejournal/4023003705.pdf'],
]

const BLOCKS = [
  { result: 'yes', name: 'Yes', text: 'One flat, one round.' },
  { result: 'laugh', name: 'Laughing', text: 'Two flat. Not clear, ask again.' },
  { result: 'no', name: 'No', text: 'Two round.' },
] as const

export function Temple({ go }: { go: (href: string) => void }) {
  return (
    <Screen title="The temple way">
      <section className="flex flex-col gap-3">
        <h2 className="m-0 text-2xl font-bold">How it is done in a temple</h2>
        <p className="m-0 text-base leading-relaxed">
          Drawing sticks is called <span lang="zh-Hant">求籤</span> (qiú qiān). People do it in Daoist, folk and Buddhist temples to get advice, and the steps go like this.
        </p>
        <ol className="m-0 list-decimal space-y-3 pl-7 text-base leading-relaxed marker:font-bold marker:text-accent">
          {STEPS.map(([name, text]) => (
            <li key={name}>
              <strong>{name}.</strong> {text}
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="m-0 text-2xl font-bold">Reading the moon blocks</h2>
        <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
          {BLOCKS.map((b) => (
            <li key={b.name} className="rounded-xl border border-line bg-panel p-3 text-center">
              <Blocks result={b.result} />
              <strong className="block text-base">{b.name}</strong>
              <span className="text-sm text-muted">{b.text}</span>
            </li>
          ))}
        </ul>
        <p className="m-0 text-sm text-muted">Names and meanings differ a little from temple to temple.</p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="m-0 text-2xl font-bold">What is old and what is new</h2>
        <p className="m-0 text-base leading-relaxed">
          <strong>Old:</strong> the sixty Chinese verses. They are the Sixty Jiazi sticks (<span lang="zh-Hant">六十甲子籤</span>), the set most often used in Taiwan, above all in temples of the sea goddess Mazu. One account traces a printed copy to the 1700s. Copies differ by a character here and there, so your temple’s paper may not match every word.
        </p>
        <p className="m-0 text-base leading-relaxed">
          <strong>New:</strong> the English lines, the titles, the wise words, the small steps and the four moods were written for this app. They are one modern reading of each verse, not a temple’s own explanation.
        </p>
        <p className="m-0 text-base leading-relaxed">
          Take a card as something to think with. It can’t tell the future, and for your health, money or a legal matter you need a person who knows that field.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="m-0 text-2xl font-bold">Where this comes from</h2>
        <ul className="m-0 flex list-none flex-col p-0">
          {SOURCES.map(([name, href]) => (
            <li key={href}>
              <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-base text-accent underline">
                {name}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <Button look="main" onClick={() => go('/')}>
        Draw a stick
      </Button>
      <p className="m-0 text-center text-sm text-muted">
        More free apps at{' '}
        <a href="https://freeappstore.online" className="text-accent underline">
          freeappstore.online
        </a>
      </p>
    </Screen>
  )
}
