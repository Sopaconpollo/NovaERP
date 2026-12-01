import { Link, Navigate, useLocation } from 'react-router-dom'
import { ArrowLeft, Clock3 } from 'lucide-react'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { findNavItem } from '../lib/navigation'
import { NotFoundPage } from './not-found-page'

export function ModulePage() {
  const { pathname, search, hash } = useLocation()
  const item = findNavItem(pathname)

  if (!item) {
    return <NotFoundPage />
  }

  if (pathname !== item.to) {
    return <Navigate replace to={{ pathname: item.to, search, hash }} />
  }

  const Icon = item.icon

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="rounded-xl bg-nova-accent/15 p-3 text-nova-accent-dark">
            <Icon aria-hidden="true" className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-nova-ink">
              {item.label}
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-nova-muted">
              {item.description}
            </p>
          </div>
        </div>
        <Badge variant="accent" className="inline-flex items-center gap-1">
          <Clock3 aria-hidden="true" className="h-3.5 w-3.5" />
          Módulo en desarrollo
        </Badge>
      </section>

      <section aria-labelledby="submodulos-title" className="space-y-3">
        <h2 id="submodulos-title" className="text-base font-semibold text-nova-ink">
          Submódulos planificados
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {item.submodules.map((submodule) => (
            <Card key={submodule.title} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-nova-ink">
                    {submodule.title}
                  </p>
                  <p className="mt-1 text-xs text-nova-muted">
                    {submodule.description}
                  </p>
                </div>
                <Badge variant="outline">Próximamente</Badge>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-nova-muted/20 bg-white p-5">
        <p className="text-sm text-nova-muted">
          Esta pantalla es informativa. No se realizan operaciones reales,
          financieras ni fiscales desde esta interfaz.
        </p>
        <Button asChild variant="outline" size="sm" className="mt-4">
          <Link to="/">
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Volver al inicio
          </Link>
        </Button>
      </section>
    </div>
  )
}
