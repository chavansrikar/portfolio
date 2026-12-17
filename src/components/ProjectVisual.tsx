import type { ProjectVisualKind } from '@/data/site'
import { asset } from '@/lib/assets'

type ProjectVisualProps = {
  kind: ProjectVisualKind
  label: string
}

function AtlasVisual() {
  return (
    <div className="pv pv--atlas">
      <div className="pv-atlas__top" aria-hidden="true">
        <span className="pv-pill">ATLAS Earth</span>
        <span className="pv-pill pv-pill--dim">NASA POWER · 30 yrs</span>
      </div>

      <div className="pv-atlas__globe" aria-hidden="true">
        <img
          src={asset('/earth/blue-marble.jpg')}
          alt=""
          width={2048}
          height={1024}
          loading="lazy"
          decoding="async"
        />
      </div>

      <div className="pv-atlas__card pv-atlas__card--one" aria-hidden="true">
        <span className="pv-atlas__label">What changed?</span>
        <strong>+1.4 °C</strong>
        <span className="pv-atlas__bars">
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
      </div>

      <div className="pv-atlas__card pv-atlas__card--two" aria-hidden="true">
        <span className="pv-atlas__label">Where?</span>
        <strong>Warangal, IN</strong>
      </div>

      <div className="pv-atlas__card pv-atlas__card--three" aria-hidden="true">
        <span className="pv-atlas__check">✓</span>
        <span>The trend is real</span>
      </div>
    </div>
  )
}

function SheafVisual() {
  return (
    <div className="pv pv--sheaf">
      <div className="pv-sheaf__stack" aria-hidden="true">
        <div className="pv-sheaf__sheet pv-sheaf__sheet--back" />
        <div className="pv-sheaf__sheet pv-sheaf__sheet--mid" />
        <div className="pv-sheaf__sheet pv-sheaf__sheet--front">
          <div className="pv-sheaf__head">
            <span className="pv-sheaf__doc">
              <span className="pv-sheaf__pdf">PDF</span>
              <span>contract.pdf</span>
            </span>
            <span className="pv-sheaf__dots">
              <i />
              <i />
              <i />
            </span>
          </div>
          <div className="pv-sheaf__lines">
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className="pv-sheaf__chips">
            <span>Merge</span>
            <span>Sign</span>
            <span>Compress</span>
          </div>
        </div>
      </div>

      <div className="pv-sheaf__callout pv-sheaf__callout--top" aria-hidden="true">
        <strong>21</strong>
        <span>free PDF tools</span>
      </div>

      <div className="pv-sheaf__callout pv-sheaf__callout--bottom" aria-hidden="true">
        <span className="pv-sheaf__lock">✓</span>
        <span className="pv-sheaf__callout-text">
          <strong>No uploads</strong>
          <small>Private by design</small>
        </span>
      </div>
    </div>
  )
}

function ClinicVisual() {
  return (
    <div className="pv pv--clinic">
      <div className="pv-browser">
        <div className="pv-browser__bar" aria-hidden="true">
          <span className="pv-browser__dots">
            <i />
            <i />
            <i />
          </span>
          <span className="pv-browser__url">drshalinis.com</span>
          <span className="pv-browser__lock" />
        </div>

        <div className="pv-clinic__page" aria-hidden="true">
          <div className="pv-clinic__nav">
            <span className="pv-clinic__logo">
              Dr. Shalini&apos;s
              <small>Homoeopathy</small>
            </span>
            <span className="pv-clinic__links">
              <i />
              <i />
              <i />
            </span>
            <span className="pv-clinic__book">Book a visit</span>
          </div>

          <div className="pv-clinic__hero">
            <div className="pv-clinic__copy">
              <span className="pv-clinic__eyebrow">Gentle care · Hyderabad</span>
              <strong className="pv-clinic__headline">
                Health that
                <br />
                feels like home.
              </strong>
              <span className="pv-clinic__line" />
              <span className="pv-clinic__line pv-clinic__line--short" />
              <span className="pv-clinic__cta">Book an appointment</span>
            </div>

            <div className="pv-clinic__art">
              <span className="pv-clinic__sun" />
              <span className="pv-clinic__leaf pv-clinic__leaf--one" />
              <span className="pv-clinic__leaf pv-clinic__leaf--two" />
              <span className="pv-clinic__stem" />
            </div>
          </div>
        </div>
      </div>

      <div className="pv-clinic__edit" aria-hidden="true">
        <span className="pv-clinic__edit-dot" />
        Easy to update · no code
      </div>
    </div>
  )
}

function ShopLaunchVisual() {
  return (
    <div className="pv pv--shoplaunch">
      <div className="pv-shop">
        <div className="pv-shop__bar" aria-hidden="true">
          <span className="pv-shop__brand">
            <span className="pv-shop__logo">S</span>
            ShopLaunch
          </span>
          <span className="pv-shop__langs">
            <span className="is-active">EN</span>
            <span lang="te">తెలుగు</span>
          </span>
        </div>

        <div className="pv-shop__hero" aria-hidden="true">
          <div>
            <span className="pv-shop__kicker">
              <span lang="te">మా దుకాణం</span> · Our shop
            </span>
            <strong className="pv-shop__headline">
              Fresh sweets,
              <span lang="te">తాజా స్వీట్లు</span>
            </strong>
          </div>
          <span className="pv-shop__order">Order now</span>
        </div>

        <div className="pv-shop__products" aria-hidden="true">
          <div className="pv-shop__product">
            <span className="pv-shop__thumb pv-shop__thumb--one" />
            <span className="pv-shop__row">
              <span className="pv-shop__name">Laddu box</span>
              <span className="pv-shop__price">₹240</span>
            </span>
          </div>
          <div className="pv-shop__product">
            <span className="pv-shop__thumb pv-shop__thumb--two" />
            <span className="pv-shop__row">
              <span className="pv-shop__name">Ghee sweets</span>
              <span className="pv-shop__price">₹360</span>
            </span>
          </div>
          <div className="pv-shop__product">
            <span className="pv-shop__thumb pv-shop__thumb--three" />
            <span className="pv-shop__row">
              <span className="pv-shop__name">Pooja pack</span>
              <span className="pv-shop__price">₹180</span>
            </span>
          </div>
        </div>
      </div>

      <div className="pv-shop__badge" aria-hidden="true">
        <strong>48h</strong>
        <span>to go live</span>
      </div>
    </div>
  )
}

function FoilVisual() {
  return (
    <div className="pv pv--foil">
      <div className="pv-foil__top" aria-hidden="true">
        <span className="pv-pill">FoilSim-RS</span>
        <span className="pv-pill pv-pill--dim">WASM + CLI</span>
      </div>

      <span className="pv-foil__badge" aria-hidden="true">
        Rust core
      </span>

      <svg className="pv-foil__wing" viewBox="0 0 360 180" aria-hidden="true">
        <defs>
          <linearGradient id="pvFoilWing" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffb38d" />
            <stop offset="1" stopColor="#b7410e" />
          </linearGradient>
        </defs>
        <g className="pv-foil__streams">
          <path d="M 6 44 C 92 18, 206 20, 354 42" />
          <path d="M 6 74 C 96 40, 222 38, 354 60" />
          <path d="M 6 72 C 104 122, 232 112, 354 86" />
          <path d="M 6 112 C 106 144, 236 136, 354 112" />
          <path d="M 6 140 C 128 162, 244 152, 354 134" />
        </g>
        <line className="pv-foil__chord" x1="46" y1="99" x2="318" y2="76" />
        <path
          className="pv-foil__airfoil"
          d="M 50 98 C 90 56, 210 44, 310 76 C 252 82, 188 92, 132 104 C 100 110, 72 108, 50 98 Z"
          fill="url(#pvFoilWing)"
        />
        <circle className="pv-foil__pivot" cx="114" cy="93" r="4" />
      </svg>

      <div className="pv-foil__card pv-foil__card--one" aria-hidden="true">
        <span className="pv-foil__label">Lift coefficient</span>
        <strong>Cl 0.82</strong>
      </div>

      <div className="pv-foil__card pv-foil__card--two" aria-hidden="true">
        <span className="pv-foil__label">Angle of attack</span>
        <strong>α 6°</strong>
      </div>
    </div>
  )
}

export function ProjectVisual({ kind, label }: ProjectVisualProps) {
  return (
    <div className="pv-wrap" role="img" aria-label={label}>
      {kind === 'atlas' && <AtlasVisual />}
      {kind === 'foil' && <FoilVisual />}
      {kind === 'sheaf' && <SheafVisual />}
      {kind === 'clinic' && <ClinicVisual />}
      {kind === 'shoplaunch' && <ShopLaunchVisual />}
    </div>
  )
}
