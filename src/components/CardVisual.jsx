import { useMemo } from 'react'

// ─── Helpers ──────────────────────────────────────────────────────────────────

// Returns a darkened version of a hex colour for the gradient end stop.
// Handles both 3-char (#abc) and 6-char (#aabbcc) formats.
function darkenHex(hex, amount = 55) {
  const clean = hex.replace('#', '')
  const full  = clean.length === 3
    ? clean.split('').map(c => c + c).join('')
    : clean

  const clamp = v => Math.max(0, Math.min(255, v))
  const r = clamp(parseInt(full.slice(0, 2), 16) - amount)
  const g = clamp(parseInt(full.slice(2, 4), 16) - amount)
  const b = clamp(parseInt(full.slice(4, 6), 16) - amount)
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
}

// ─── Size presets ─────────────────────────────────────────────────────────────
// Real credit card aspect ratio is 85.6 mm × 54 mm ≈ 1.585 : 1

const SIZES = {
  sm: {
    width:   120,
    height:  76,
    padding: 8,
    chip:    { width: 18, height: 13 },
    issuer:  'text-[7px] tracking-[0.14em]',
    dots:    'text-[6.5px] tracking-wide',
    name:    'text-[7.5px]',
    shadow:  'shadow',
  },
  md: {
    width:   292,
    height:  184,
    padding: 18,
    chip:    { width: 40, height: 30 },
    issuer:  'text-[11px] tracking-[0.14em]',
    dots:    'text-[11px] tracking-widest',
    name:    'text-[13px]',
    shadow:  'shadow-lg',
  },
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function CardVisual({ card, size = 'sm' }) {
  const s = SIZES[size] ?? SIZES.sm
  const darkerColor = useMemo(() => darkenHex(card.colorHex, 55), [card.colorHex])

  return (
    <div
      className={`rounded-xl relative overflow-hidden ${s.shadow} shrink-0 select-none`}
      style={{
        width:      s.width,
        height:     s.height,
        background: `linear-gradient(135deg, ${card.colorHex} 0%, ${darkerColor} 100%)`,
      }}
    >
      {/* Gloss — bright top-left highlight fading to a dark vignette at bottom-right */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.16] via-transparent to-black/[0.24] pointer-events-none" />

      {/* ── Top row: EMV chip + issuer name ───────────────────────── */}
      <div
        className="absolute top-0 left-0 right-0 flex items-start justify-between"
        style={{ padding: s.padding }}
      >
        {/* EMV chip — gold rectangle with contact-pad lines */}
        <div
          className="rounded-sm bg-[#F59E0B] relative overflow-hidden shrink-0"
          style={{ width: s.chip.width, height: s.chip.height }}
        >
          {/* Horizontal contact lines */}
          <div className="absolute inset-x-0 inset-y-[25%] flex flex-col justify-between">
            <div className="h-px bg-[#A0680A]/55" />
            <div className="h-px bg-[#A0680A]/55" />
          </div>
          {/* Vertical centre divider */}
          <div className="absolute inset-y-0 left-1/2 w-px bg-[#A0680A]/40" />
        </div>

        {/* Issuer name */}
        <span className={`text-white/65 font-bold uppercase ${s.issuer} leading-none`}>
          {card.issuer}
        </span>
      </div>

      {/* ── Bottom row: masked PAN + card name ────────────────────── */}
      <div
        className="absolute bottom-0 left-0 right-0 flex flex-col"
        style={{ padding: s.padding, gap: 3 }}
      >
        {/* Masked card number — purely decorative */}
        <span className={`text-white/30 font-mono ${s.dots} leading-none`}>
          •••• •••• •••• ••••
        </span>

        {/* Card name */}
        <span className={`text-white font-bold ${s.name} leading-tight truncate`}>
          {card.name}
        </span>
      </div>
    </div>
  )
}
