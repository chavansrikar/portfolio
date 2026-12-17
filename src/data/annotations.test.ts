import { describe, expect, it } from 'vitest'
import { annotationFor, annotations } from './annotations'

describe('feature annotations', () => {
  it('gives every feature a title and a first-person note on what it conveys', () => {
    for (const [id, note] of Object.entries(annotations)) {
      expect(note.title.trim(), `${id} has a title`).not.toBe('')
      expect(note.conveys.trim(), `${id} explains what it conveys`).not.toBe('')
    }
  })

  it('drops notes for features that were removed from the page', () => {
    for (const id of ['about', 'about-photo', 'vbyld', 'hero-terminal']) {
      expect(annotations[id], `${id} is gone`).toBeUndefined()
    }
  })

  it('resolves generated divider ids through the shared divider note', () => {
    expect(annotationFor('divider-01')).toBe(annotations.divider)
    expect(annotationFor('divider-11')).toBe(annotations.divider)
    expect(annotationFor('not-a-feature')).toBeUndefined()
  })
})
