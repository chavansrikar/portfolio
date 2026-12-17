/**
 * Hero — the passport-card landing.
 *
 * Conveys: identity through one crafted object instead of a wall of intro
 * copy. The passport profile card is the first screen; moving the cursor
 * across the portrait reveals monochrome ASCII glyphs in a small spotlight
 * around the pointer, over the cream grid-paper stage.
 */

import type { CSSProperties } from 'react'
import { motion } from 'framer-motion'
import { profile } from '@/data/site'
import { AsciiGridField } from './AsciiGridField'
import { ProfileCard } from './ProfileCard'

export function Hero() {
  // Decorative glyphs on the hero stage inherit near-black ink.
  const inkStyle = {
    '--ascii-ink': '#111111',
    '--ascii-ink-rgb': '17 17 17',
  } as CSSProperties

  return (
    <section
      id="home"
      data-annotate="hero"
      style={inkStyle}
      className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#f1eee3] pt-28 pb-16 text-[#111] sm:pt-32"
    >
      <h1 className="sr-only">
        {profile.name} — {profile.role}
      </h1>

      {/* Background layers */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[#f1eee3]" />
        {/* graph-paper grid */}
        <div
          aria-hidden
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(17,17,17,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,17,17,0.07) 1px, transparent 1px)',
            backgroundSize: '34px 34px',
          }}
        />
        {/* Ambient glyph field fades toward the edges so the passport card
            stays the focus. */}
        <div
          aria-hidden
          data-annotate="hero-grid"
          className="pointer-events-none absolute inset-0"
          style={{
            filter: 'grayscale(1) brightness(0)',
            opacity: 0.13,
            maskImage:
              'radial-gradient(ellipse at center, transparent 18%, #000 62%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse at center, transparent 18%, #000 62%, transparent 100%)',
          }}
        >
          <AsciiGridField />
        </div>
        <div className="absolute left-1/2 top-1/2 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e2462f]/10 blur-[130px]" />
        <div className="absolute inset-0 noise opacity-[0.08] mix-blend-overlay" />

        {/* Periodic CRT scan band */}
        <div className="hero-scan absolute inset-x-0 h-28" />

        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#f1eee3]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex w-full justify-center px-5 sm:px-8"
      >
        <ProfileCard />
      </motion.div>
    </section>
  )
}
