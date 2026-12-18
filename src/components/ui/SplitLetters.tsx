/**
 * SplitLetters — card titles that lift letter by letter on hover or focus.
 *
 * Conveys: the Hover Lab's split-letter stagger applied where titles already
 * invite a closer look. Words stay grouped as nowrap inline-blocks so long
 * titles wrap naturally; letters are decorative and the heading carries the
 * readable label. The movement is pure CSS and stops under reduced motion.
 */

import { Fragment, type CSSProperties } from 'react'

/** Keep the stagger snappy on long project titles instead of trailing off. */
const MAX_STAGGER_INDEX = 14

type Props = {
  /** Plain title text to split into words and letters. */
  text: string
}

export function SplitLetters({ text }: Props) {
  const words = text.split(/\s+/).filter(Boolean)
  let letterIndex = 0

  return (
    <span className="split-title inline-block" aria-hidden="true">
      {words.map((word, wordIndex) => (
        <Fragment key={`${word}-${wordIndex}`}>
          {/* A real space text node keeps wrapping and innerText readable. */}
          {wordIndex > 0 && ' '}
          <span className="split-word inline-block whitespace-nowrap">
            {Array.from(word).map((letter, index) => {
              const stagger = Math.min(letterIndex++, MAX_STAGGER_INDEX)
              return (
                <span
                  key={`${letter}-${index}`}
                  className="split-letter"
                  style={{ '--split-i': stagger } as CSSProperties}
                >
                  {letter}
                </span>
              )
            })}
          </span>
        </Fragment>
      ))}
    </span>
  )
}
