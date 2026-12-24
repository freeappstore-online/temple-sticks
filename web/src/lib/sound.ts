/** Small wooden sounds, made on the spot so there is nothing to download. */
let context: AudioContext | null = null

function audio(): AudioContext | null {
  if (typeof AudioContext === 'undefined') return null
  context ??= new AudioContext()
  if (context.state === 'suspended') void context.resume()
  return context
}

function knock(ctx: AudioContext, at: number, pitch: number, loud: number) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(pitch, at)
  osc.frequency.exponentialRampToValueAtTime(pitch * 0.6, at + 0.05)
  gain.gain.setValueAtTime(loud, at)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.07)
  osc.connect(gain).connect(ctx.destination)
  osc.start(at)
  osc.stop(at + 0.08)
}

export function rattle(ms: number) {
  const ctx = audio()
  if (!ctx) return
  for (let t = 0; t < ms / 1000; t += 0.045) {
    knock(ctx, ctx.currentTime + t + Math.random() * 0.02, 900 + Math.random() * 1100, 0.05 + Math.random() * 0.05)
  }
}

/** Two crescents of wood landing on the floor. */
export function clack() {
  const ctx = audio()
  if (!ctx) return
  knock(ctx, ctx.currentTime, 520, 0.25)
  knock(ctx, ctx.currentTime + 0.09, 430, 0.22)
  knock(ctx, ctx.currentTime + 0.2, 480, 0.08)
}

/** A small temple bowl. */
export function bell() {
  const ctx = audio()
  if (!ctx) return
  const parts: [number, number][] = [
    [528, 0.12],
    [1420, 0.05],
    [2650, 0.02],
  ]
  for (const [pitch, loud] of parts) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.frequency.value = pitch
    gain.gain.setValueAtTime(loud, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.2)
    osc.connect(gain).connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 2.3)
  }
}
