import { RefreshCw, X } from 'lucide-react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { Button } from './ui/button'

export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW()

  if (!needRefresh && !offlineReady) {
    return null
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-xl flex-col gap-3 rounded-xl border border-nova-muted/30 bg-white p-4 shadow-lg sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        <p className="text-sm font-semibold text-nova-ink">
          {needRefresh
            ? 'Hay una nueva versión disponible'
            : 'La aplicación ya funciona sin conexión'}
        </p>
        <p className="text-xs text-nova-muted">
          {needRefresh
            ? 'La actualización se aplicará solo cuando lo confirmes.'
            : 'Solo se han guardado recursos públicos de la aplicación.'}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {needRefresh && (
          <Button
            type="button"
            size="sm"
            variant="accent"
            onClick={() => void updateServiceWorker(true)}
          >
            <RefreshCw aria-hidden="true" className="h-4 w-4" />
            Actualizar
          </Button>
        )}
        <Button
          type="button"
          size="sm"
          variant="ghost"
          aria-label="Cerrar aviso"
          onClick={() => {
            setNeedRefresh(false)
            setOfflineReady(false)
          }}
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
