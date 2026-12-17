/**
 * Reveal, RevealGroup and RevealItem — scroll-triggered entrances.
 *
 * Conveys: content arrives with intent instead of appearing all at once.
 * Framer Motion variants handle stagger, and reduced-motion users get the
 * final state immediately.
 */

import { motion, type Variants } from 'framer-motion'
import type { ReactNode } from 'react'

const EASE = [0.22, 1, 0.36, 1] as const

const variants: Variants = {
  hidden: { opacity: 0, y: 28 },
  // `custom` carries the caller's delay. Omit the key entirely when there is
  // no delay so staggerChildren in RevealGroup isn't overwritten (a child's
  // variant transition wins over the inherited stagger delay).
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: EASE,
      ...(delay ? { delay } : {}),
    },
  }),
}

/** Fades + lifts children into view once, with an optional delay. */
export function Reveal({
  children,
  delay = 0,
  className,
  as = 'div',
}: {
  children: ReactNode
  delay?: number
  className?: string
  as?: 'div' | 'span' | 'li' | 'section' | 'article' | 'header'
}) {
  const MotionTag = motion[as] as typeof motion.div
  return (
    <MotionTag
      className={className}
      variants={variants}
      custom={delay}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-80px' }}
    >
      {children}
    </MotionTag>
  )
}

/** Staggered container that reveals its children one after another. */
export function RevealGroup({
  children,
  className,
  stagger = 0.09,
}: {
  children: ReactNode
  className?: string
  stagger?: number
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: stagger } },
      }}
    >
      {children}
    </motion.div>
  )
}

export function RevealItem({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <motion.div className={className} variants={variants}>
      {children}
    </motion.div>
  )
}
