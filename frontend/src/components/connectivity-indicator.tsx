import { Wifi, WifiOff } from 'lucide-react'
import { useOnlineStatus } from '../hooks/use-online-status'
import { cn } from '../lib/utils'

export function ConnectivityIndicator() {
  const isOnline = useOnlineStatus()

  return (
    <div
      role="status"
      aria-label="Conectividad del navegador"
      aria-live="polite"
      className={cn(
        'inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium',
        isOnline
          ? 'bg-nova-accent/15 text-nova-accent-dark'
          : 'bg-nova-alert/10 text-nova-alert',
      )}
    >
      {isOnline ? (
        <Wifi aria-hidden="true" className="h-4 w-4" />
      ) : (
        <WifiOff aria-hidden="true" className="h-4 w-4" />
      )}
      <span className="hidden sm:inline">Navegador:</span>
      <span>{isOnline ? 'En línea' : 'Sin conexión'}</span>
      {!isOnline && (
        <span className="sr-only">
          Las operaciones financieras no están disponibles sin conexión.
        </span>
      )}
    </div>
  )
}
