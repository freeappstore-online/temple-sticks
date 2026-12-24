import { useSyncExternalStore } from 'react'
import { getPreference, setPreference } from '@freeappstore/sdk/persist'

/** A card someone chose to keep. It stays on this device. */
export interface Kept {
  id: string
  n: number
  question: string
  note: string
  at: number
}

const NAMESPACE = 'temple-sticks'
const KEY = 'kept'

function isKept(value: unknown): value is Kept[] {
  return (
    Array.isArray(value) &&
    value.every((item) => {
      if (typeof item !== 'object' || item === null) return false
      const k = item as Partial<Kept>
      return (
        typeof k.id === 'string' &&
        typeof k.n === 'number' &&
        k.n >= 1 &&
        k.n <= 60 &&
        typeof k.question === 'string' &&
        typeof k.note === 'string' &&
        typeof k.at === 'number'
      )
    })
  )
}

/** Data that cannot be read is left alone: this visit works, but writes nothing over it. */
function load(): { value: Kept[]; saving: boolean; unreadable: boolean } {
  const result = getPreference(NAMESPACE, KEY, isKept)
  if (!result.ok) return { value: [], saving: false, unreadable: result.reason !== 'unavailable' }
  return { value: result.value ?? [], saving: true, unreadable: false }
}

let state = load()
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Returns false when this browser would not store the change. */
function change(next: (now: Kept[]) => Kept[]): boolean {
  const value = next(state.value)
  const saving = !state.unreadable && setPreference(NAMESPACE, KEY, value, isKept).ok
  state = { ...state, value, saving }
  for (const listener of listeners) listener()
  return saving
}

export const keep = (n: number, question: string) => {
  const item: Kept = { id: crypto.randomUUID(), n, question: question.trim(), note: '', at: Date.now() }
  return { id: item.id, saved: change((now) => [item, ...now]) }
}

export const setNote = (id: string, note: string) =>
  change((now) => now.map((k) => (k.id === id ? { ...k, note } : k)))

export const letGo = (id: string) => change((now) => now.filter((k) => k.id !== id))

export function useKept() {
  return useSyncExternalStore(subscribe, () => state)
}
