import { initApp } from '@freeappstore/sdk'
import { type NavItem, Shell } from '@freeappstore/sdk/ui'
import { useEffect, useReducer, useState } from 'react'
import { cardFor } from './data/cards'
import { START, step } from './lib/draw'
import { SETTINGS } from './lib/prefs'
import { Cards, OneCard } from './screens/Cards'
import { Draw } from './screens/Draw'
import { Kept } from './screens/Kept'
import { Temple } from './screens/Temple'
import { Icon, ICONS } from './ui'

export const fas = initApp({ appId: 'temple-sticks' })

const NAV: NavItem[] = [
  { label: 'Draw', href: '/', title: 'Temple Sticks', icon: <Icon d={ICONS.draw} /> },
  { label: 'My cards', href: '/kept', title: 'My cards | Temple Sticks', icon: <Icon d={ICONS.kept} /> },
  { label: 'All 60', href: '/cards', title: 'All sixty cards | Temple Sticks', icon: <Icon d={ICONS.all} /> },
  { label: 'Temple', href: '/temple', title: 'The temple way | Temple Sticks', icon: <Icon d={ICONS.temple} /> },
]

export default function App() {
  const [path, setPath] = useState(location.pathname)
  // Held here so a look at another screen does not lose the stick in hand.
  const [draw, act] = useReducer(step, START)
  const [filter, setFilter] = useState('')

  useEffect(() => {
    const sync = () => setPath(location.pathname)
    addEventListener('popstate', sync)
    return () => removeEventListener('popstate', sync)
  }, [])

  const go = (href: string) => {
    history.pushState(null, '', href)
    setPath(location.pathname)
  }

  const one = /^\/cards\/(\d+)\/?$/.exec(path)
  const n = one ? Number(one[1]) : 0
  useEffect(() => {
    const card = cardFor(n)
    if (card) document.title = `Stick ${n}: ${card.title} | Temple Sticks`
  }, [n])

  return (
    <Shell
      app={fas}
      appName="Temple Sticks"
      nav={NAV}
      navPlacement="bottom"
      onNavigate={go}
      settings={SETTINGS}
      headerActions={
        one ? (
          <button type="button" onClick={() => go('/cards')} className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-xl border-0 bg-transparent px-2 text-base font-bold text-accent">
            <Icon d={ICONS.back} className="size-5" /> All 60
          </button>
        ) : undefined
      }
      about="Draw a stick the way it is done in the temples and read the wise words on its card. The Chinese verses are the traditional Sixty Jiazi set. The English and the advice were written for this app. Your questions, cards and notes stay on this device."
    >
      {one ? (
        <OneCard key={n} n={n} go={go} />
      ) : path === '/kept' ? (
        <Kept go={go} />
      ) : path === '/cards' ? (
        <Cards go={go} filter={filter} setFilter={setFilter} />
      ) : path === '/temple' ? (
        <Temple go={go} />
      ) : (
        <Draw draw={draw} act={act} go={go} />
      )}
    </Shell>
  )
}
