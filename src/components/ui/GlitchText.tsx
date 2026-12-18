/**
 * GlitchText — a short display phrase that tears into RGB slices on hover or
 * keyboard focus of its heading/header.
 *
 * Conveys: the Hover Lab's RGB glitch kept to one high-intent phrase (the
 * contact invitation). The visible text stays in the DOM for selection and
 * screen readers; CSS pseudo-elements draw the coral/cyan slices on top and
 * disappear entirely under reduced motion.
 */

type Props = {
  text: string
}

export function GlitchText({ text }: Props) {
  return (
    <span data-testid="glitch-word" data-text={text} className="glitch-word">
      {text}
    </span>
  )
}
