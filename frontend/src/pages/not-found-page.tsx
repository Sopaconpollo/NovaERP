import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { Button } from '../components/ui/button'

export function NotFoundPage() {
  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <span className="rounded-full bg-nova-accent/15 p-4 text-nova-accent-dark">
        <Compass aria-hidden="true" className="h-8 w-8" />
      </span>
      <div>
        <h1 className="text-2xl font-bold text-nova-ink">
          Página no encontrada
        </h1>
        <p className="mt-2 text-sm text-nova-muted">
          La ruta solicitada no existe en NovaERP.
        </p>
      </div>
      <Button asChild>
        <Link to="/">Ir al inicio</Link>
      </Button>
    </section>
  )
}
