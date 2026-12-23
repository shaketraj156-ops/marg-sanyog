export function BrandMark({ className = 'brand-mark' }: { className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      <svg viewBox="0 0 274 284" fill="none" xmlns="http://www.w3.org/2000/svg" role="presentation">
        <path
          d="M32 33C32 108 66 132 102 154C127 170 137 182 137 210V250M242 33C242 108 208 132 172 154C147 170 137 182 137 210V250"
          stroke="#1d4ed8"
          strokeWidth="26"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="137"
          y1="33"
          x2="137"
          y2="197"
          stroke="#f97316"
          strokeWidth="26"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}
