import { type ComponentProps, type ReactNode, useEffect, useRef } from 'react'

export const ICONS = {
  draw: 'M7 11h10l-1 9H8zM9 11 7 3M12 11V2M15 11l2-8',
  kept: 'M6 3h12v18l-6-4-6 4z',
  all: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  temple: 'M3 9c4 0 7-2 9-5 2 3 5 5 9 5M6 9v11M18 9v11M4 20h16M10 20v-6h4v6',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  share: 'M12 15V3M8 7l4-4 4 4M5 12v8h14v-8',
  sound: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11',
  bin: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
}

export function Icon({ d, className = 'size-6' }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}>
      <path d={d} />
    </svg>
  )
}

const LOOKS = {
  main: 'border-accent bg-accent text-paper hover:bg-accent-hover hover:border-accent-hover',
  plain: 'border-line-strong bg-paper text-ink hover:bg-panel',
}

export function Button({ look = 'plain', className = '', ...rest }: ComponentProps<'button'> & { look?: keyof typeof LOOKS }) {
  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border px-5 py-2 text-base font-bold transition-colors disabled:cursor-default disabled:opacity-60 ${LOOKS[look]} ${className}`}
    />
  )
}

export function Screen({ title, children, wide = false }: { title: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={`mx-auto flex w-full flex-col gap-5 px-[16px] py-5 ${wide ? 'max-w-4xl' : 'max-w-xl'}`}>
      <h1 className="sr-only">{title}</h1>
      {children}
    </div>
  )
}

/** The heading of one step of the ritual. It takes focus so a screen reader follows along. */
export function StepTitle({ children, focus = true }: { children: ReactNode; focus?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (!focus) return
    ref.current?.focus({ preventScroll: true })
    ref.current?.scrollIntoView({ block: 'start' })
  }, [focus])
  return (
    <h2 ref={ref} tabIndex={-1} className="m-0 scroll-mt-24 text-center text-2xl leading-tight font-bold text-balance outline-none">
      {children}
    </h2>
  )
}
