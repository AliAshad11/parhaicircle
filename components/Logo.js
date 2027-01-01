// Original ParhaiCircle logo: an open book whose pages curve into a circle
// of dots — students gathered around shared study.
export default function Logo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="ParhaiCircle logo">
      <circle cx="32" cy="32" r="29" fill="none" stroke="#f5a623" strokeWidth="3" strokeDasharray="0.1 9.2" strokeLinecap="round" />
      <path d="M32 20 C26 15, 18 14, 13 16 L13 44 C18 42, 26 43, 32 48 C38 43, 46 42, 51 44 L51 16 C46 14, 38 15, 32 20 Z" fill="#ffffff" />
      <path d="M32 20 L32 48" stroke="#23215e" strokeWidth="2.5" />
      <path d="M18 23 C22 22, 26 22.5, 29 24 M18 30 C22 29, 26 29.5, 29 31 M18 37 C22 36, 26 36.5, 29 38" stroke="#312e81" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M46 23 C42 22, 38 22.5, 35 24 M46 30 C42 29, 38 29.5, 35 31 M46 37 C42 36, 38 36.5, 35 38" stroke="#b45309" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}
