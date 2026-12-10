import { ApiHealthStatus } from '../features/api-health/api-health-status'
import { Dashboard } from '../features/dashboard/dashboard'
import { Badge } from '../components/ui/badge'

export function HomePage() {
  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <Badge variant="outline">Espacio de trabajo provisional</Badge>
        <h1 className="text-2xl font-bold tracking-tight text-nova-ink sm:text-3xl">
          Bienvenido a NovaERP
        </h1>
        <p className="max-w-3xl text-sm text-nova-muted sm:text-base">
          Esta es la base de la aplicación: navegación, diseño adaptable y
          capacidades de PWA. Los módulos de gestión se habilitarán
          progresivamente y siempre con datos reales del backend.
        </p>
      </section>

      <ApiHealthStatus />
      <Dashboard />

      <section className="rounded-xl border border-nova-muted/20 bg-white p-5">
        <h2 className="text-base font-semibold text-nova-ink">
          Estado del proyecto
        </h2>
        <p className="mt-2 text-sm text-nova-muted">
          No hay autenticación, formularios comerciales ni lógica tributaria.
          Las proformas, cuando se implementen, se identificarán como documentos
          no válidos como factura de venta. NovaERP no emite facturas fiscales.
        </p>
      </section>
    </div>
  )
}
