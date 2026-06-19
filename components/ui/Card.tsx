import { clsx } from 'clsx'
import type { HTMLAttributes } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean
  padded?: boolean
}

export default function Card({ hover, padded = true, className, children, ...props }: CardProps) {
  return (
    <div
      className={clsx(
        'rounded-card border border-line bg-surface',
        padded && 'p-6',
        hover && 'transition-colors duration-150 hover:border-line-strong hover:bg-surface-hover',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
