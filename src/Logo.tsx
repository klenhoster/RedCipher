export default function Logo({ size = 28 }: { size?: number }) {
  return (<svg width={size} height={size} viewBox="0 0 32 32" aria-label="REDCIPHER"><rect width="32" height="32" rx="9" fill="#0b0b0d" style={{ stroke: 'rgb(var(--accent))' }} strokeWidth="1.5"/><path d="M9 23V9h8a4.5 4.5 0 0 1 0 9h-8m7 0 6 5" fill="none" stroke="#f5f5f7" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg>)
}
