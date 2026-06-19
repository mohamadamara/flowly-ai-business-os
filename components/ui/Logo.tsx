/* eslint-disable @next/next/no-img-element */

// Flowly brand mark. To swap in a different asset, drop your file in /public
// and change the `src` below (e.g. '/flowly-logo.png').
export default function Logo({ className = '' }: { className?: string }) {
  return <img src="/flowly-logo.svg" alt="Flowly" className={className} draggable={false} />
}
