import { useEffect, useRef, useState } from 'react'

type Asking = { requestPermission?: () => Promise<'granted' | 'denied'> }

const supported = () => typeof DeviceMotionEvent !== 'undefined' && matchMedia('(pointer: coarse)').matches
const mustAsk = () => supported() && typeof (DeviceMotionEvent as unknown as Asking).requestPermission === 'function'

/**
 * Calls `onShake` when the phone is shaken. iPhones only share motion after the
 * person allows it, so `ask` is offered there and is null everywhere else.
 */
export function useShake(active: boolean, onShake: () => void) {
  const [allowed, setAllowed] = useState(() => supported() && !mustAsk())
  const latest = useRef(onShake)
  useEffect(() => {
    latest.current = onShake
  })

  useEffect(() => {
    if (!active || !allowed) return
    let before: [number, number, number] | null = null
    let hits: number[] = []
    const moved = (event: DeviceMotionEvent) => {
      const a = event.accelerationIncludingGravity
      if (a?.x == null || a.y == null || a.z == null) return
      if (before) {
        const jump = Math.hypot(a.x - before[0], a.y - before[1], a.z - before[2])
        if (jump > 14) {
          const now = Date.now()
          hits = [...hits.filter((t) => now - t < 900), now]
          // Three hard jolts within a second: a shake, not a step or a bump.
          if (hits.length >= 3) {
            hits = []
            latest.current()
          }
        }
      }
      before = [a.x, a.y, a.z]
    }
    addEventListener('devicemotion', moved)
    return () => removeEventListener('devicemotion', moved)
  }, [active, allowed])

  const ask =
    !allowed && mustAsk()
      ? async () => {
          try {
            const answer = await (DeviceMotionEvent as unknown as Required<Asking>).requestPermission()
            setAllowed(answer === 'granted')
            return answer === 'granted'
          } catch {
            return false
          }
        }
      : null
  return { ready: allowed, ask }
}
