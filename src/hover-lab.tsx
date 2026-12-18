/**
 * Entry point for the standalone Hover Lab page.
 *
 * Mounts the 20-effect gallery with the shared stylesheet, the lab-scoped
 * CSS and reduced-motion support. Separate from the main portfolio entry so
 * nothing here changes the shipped page.
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import './index.css'
import './hover-lab/lab.css'
import { HoverLab } from './hover-lab/HoverLab'

createRoot(document.getElementById('hover-lab-root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <HoverLab />
    </MotionConfig>
  </StrictMode>
)
