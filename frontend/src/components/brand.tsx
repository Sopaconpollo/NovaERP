import { cn } from '../lib/utils'

interface BrandProps {
  compact?: boolean
  className?: string
}

export function Brand({ compact = false, className }: BrandProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <svg
        viewBox="0 0 40 40"
        className="h-10 w-10 shrink-0"
        role="img"
        aria-label="Marca provisional de NovaERP"
      >
        <rect width="40" height="40" rx="11" fill="#0F172A" />
        <path
          d="M12 29V11h4.6l7 11.2V11H28v18h-4.6L16.4 17.8V29H12Z"
          fill="#0D9488"
        />
        <path d="M12 11h4.6v3.2H12V11Z" fill="#F8FAFC" opacity="0.9" />
      </svg>
      <div className="leading-tight">
        <p className="text-lg font-bold tracking-tight text-nova-ink">NovaERP</p>
        {!compact && (
          <p className="text-xs text-nova-muted">Gestión empresarial</p>
        )}
      </div>
    </div>
  )
}
