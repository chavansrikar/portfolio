/**
 * Ambient, Sonoma-inspired backdrop for the whole site.
 *
 * Pure CSS: a handful of GPU-promoted layers with long, staggered transform
 * animations, a near-black wash for text contrast and a very faint grain.
 * No image assets, no network requests, no JS animation loop. The root is
 * fixed, non-interactive and sits at z-0 — behind every piece of UI
 * (navbar z-110, cursor z-150, dialogs z-200) but above the body background.
 */
export function Wallpaper() {
  return (
    <div
      aria-hidden="true"
      data-testid="wallpaper"
      className="wallpaper pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Two wide, crossing gradient ribbons */}
      <div className="wallpaper__layer wallpaper__ribbon wallpaper__ribbon--one animate-wallpaper-ribbon-a" />
      <div className="wallpaper__layer wallpaper__ribbon wallpaper__ribbon--two animate-wallpaper-ribbon-b" />

      {/* Deep blue / indigo / violet / teal glows, with one restrained warm accent */}
      <div className="wallpaper__layer wallpaper__blob wallpaper__blob--blue animate-wallpaper-a" />
      <div className="wallpaper__layer wallpaper__blob wallpaper__blob--indigo animate-wallpaper-b" />
      <div className="wallpaper__layer wallpaper__blob wallpaper__blob--violet animate-wallpaper-c" />
      <div className="wallpaper__layer wallpaper__blob wallpaper__blob--teal animate-wallpaper-d" />
      <div className="wallpaper__layer wallpaper__blob wallpaper__blob--warm animate-wallpaper-e" />

      {/* Near-black wash + vignette keep all foreground copy high-contrast */}
      <div className="wallpaper__wash absolute inset-0" />
      <div className="wallpaper__vignette absolute inset-0" />

      {/* Reuse the repo's inline-SVG grain — no new asset, no request */}
      <div className="noise absolute inset-0 opacity-[0.035] mix-blend-overlay" />
    </div>
  )
}
