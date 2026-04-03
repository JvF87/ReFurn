export default function Logo({ className = 'h-8' }) {
  return (
    <svg className={className} viewBox="0 0 180 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Chair/leaf recycling icon */}
      <g transform="translate(0, 4)">
        <path d="M8 28V12C8 8 10 6 14 6C18 6 20 8 20 12V18H12" stroke="#C4612A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        <path d="M20 18C20 22 18 26 14 28" stroke="#1C3A2B" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
        <path d="M5 28H23" stroke="#1C3A2B" strokeWidth="2.5" strokeLinecap="round"/>
        <path d="M17 10C19 8 22 8 24 10" stroke="#C4612A" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.6"/>
      </g>
      {/* "Re" in terracotta */}
      <text x="32" y="29" fontFamily="'Playfair Display', serif" fontWeight="700" fontSize="26" fill="#C4612A">Re</text>
      {/* "Furn" in forest green */}
      <text x="72" y="29" fontFamily="'Playfair Display', serif" fontWeight="700" fontSize="26" fill="#1C3A2B">Furn</text>
    </svg>
  );
}
