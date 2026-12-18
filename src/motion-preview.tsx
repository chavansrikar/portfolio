/**
 * Entry point for the standalone motion preview page.
 *
 * Mounts the review gallery with the shared stylesheet and reduced-motion
 * support. Kept separate from the main portfolio entry so nothing here
 * touches the shipped page.
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import './index.css'
import { MotionPreview } from './preview/MotionPreview'

createRoot(document.getElementById('motion-preview-root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <MotionPreview />
    </MotionConfig>
  </StrictMode>
)
