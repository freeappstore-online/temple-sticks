import { useSetting } from '@freeappstore/sdk/ui'

/** Shown on the Settings screen. Each one is saved on the device by the Shell. */
export const SETTINGS = [
  { key: 'sound', label: 'Sound', type: 'toggle' as const, default: true },
  { key: 'blocks', label: 'Ask the moon blocks before opening a card', type: 'toggle' as const, default: true },
  { key: 'three', label: 'Ask for three yes answers, as many temples do', type: 'toggle' as const, default: false },
  { key: 'pinyin', label: 'Show pinyin under the verse', type: 'toggle' as const, default: true },
]

export function usePrefs() {
  const [sound] = useSetting<boolean>('sound')
  const [blocks] = useSetting<boolean>('blocks')
  const [three] = useSetting<boolean>('three')
  const [pinyin] = useSetting<boolean>('pinyin')
  return { sound: sound ?? true, blocks: blocks ?? true, three: three ?? false, pinyin: pinyin ?? true }
}
