import { useEffect, useState } from 'react'
import { Button } from '../../components/ui/button'
import { Card } from '../../components/ui/card'
import { ApiError } from '../../lib/http-client'
import { cn } from '../../lib/utils'
import { getApiHealth } from './health-api'

type Result = { attempt: number; available: true } | {
  attempt: number
  available: false
  detail: string
  suggestRetry: boolean
}

function explainFailure(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.kind === 'timeout') return 'La API tardó demasiado en responder.'
    if (error.kind === 'response') return 'La API devolvió una respuesta inesperada.'
  }
  return 'No se pudo comprobar la conexión con la API.'
}

export function ApiHealthStatus() {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<Result>()

  useEffect(() => {
    const recheck = () => setAttempt((current) => current + 1)
    window.addEventListener('online', recheck)
    window.addEventListener('offline', recheck)
    return () => {
      window.removeEventListener('online', recheck)
      window.removeEventListener('offline', recheck)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    void getApiHealth(controller.signal).then(
      () => {
        if (!controller.signal.aborted) setResult({ attempt, available: true })
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setResult({
            attempt,
            available: false,
            detail: explainFailure(error),
            suggestRetry: navigator.onLine && error instanceof ApiError
              && ['network', 'timeout', 'http', 'response'].includes(error.kind),
          })
        }
      },
    )
    return () => controller.abort()
  }, [attempt])

  const current = result?.attempt === attempt ? result : undefined
  const status = !current ? 'Verificando' : current.available ? 'Disponible' : 'No disponible'

  return (
    <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
      <section aria-labelledby="api-health-title" className="space-y-1">
        <h2 id="api-health-title" className="text-base font-semibold text-nova-ink">
          Estado de la API
        </h2>
        <div role="status" aria-label="Disponibilidad de la API" aria-live="polite" aria-atomic="true">
          <p className={cn('text-sm font-medium', current?.available && 'text-nova-accent-dark')}>
            {status}
          </p>
          {current && !current.available && (
            <>
              <p className="text-sm text-nova-ink">{current.detail}</p>
              {current.suggestRetry && (
                <p className="text-sm text-nova-muted">
                  Si el servidor estuvo inactivo, puede tardar en reactivarse. Espera un momento y vuelve a comprobar.
                </p>
              )}
            </>
          )}
        </div>
        <p className="text-sm text-nova-muted">Resultado de la comprobación del servicio HTTP.</p>
      </section>
      <Button
        type="button"
        variant="outline"
        className="motion-reduce:transition-none"
        onClick={() => setAttempt((current) => current + 1)}
      >
        Volver a comprobar la API
      </Button>
    </Card>
  )
}
