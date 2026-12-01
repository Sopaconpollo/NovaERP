import {
  Activity,
  AlertTriangle,
  Boxes,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../components/ui/card'
import { Badge } from '../../components/ui/badge'

interface Indicator {
  title: string
  value: string
  detail: string
  icon: LucideIcon
}

const indicators: Indicator[] = [
  {
    title: 'Ventas del mes',
    value: 'Sin datos disponibles',
    detail: 'El indicador se conectará al backend en fases posteriores.',
    icon: TrendingUp,
  },
  {
    title: 'Cuentas por cobrar',
    value: 'Sin datos disponibles',
    detail: 'No se muestran cifras ficticias.',
    icon: Wallet,
  },
  {
    title: 'Cuentas por pagar',
    value: 'Sin datos disponibles',
    detail: 'No se muestran cifras ficticias.',
    icon: Wallet,
  },
  {
    title: 'Inventario',
    value: 'Sin datos disponibles',
    detail: 'El Kardex estará disponible con el módulo de inventario.',
    icon: Boxes,
  },
  {
    title: 'Actividad reciente',
    value: 'Aún no hay actividad registrada',
    detail: 'Los movimientos aparecerán cuando exista información real.',
    icon: Activity,
  },
  {
    title: 'Alertas',
    value: 'Sin alertas por ahora',
    detail: 'Las alertas no sustituyen la revisión profesional.',
    icon: AlertTriangle,
  },
]

export function Dashboard() {
  return (
    <section aria-labelledby="indicadores-title" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="indicadores-title" className="text-xl font-semibold text-nova-ink">
            Indicadores generales
          </h2>
          <p className="text-sm text-nova-muted">
            Panel inicial: estados vacíos a la espera del backend.
          </p>
        </div>
        <Badge variant="accent">Datos no disponibles</Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {indicators.map((indicator) => {
          const Icon = indicator.icon
          return (
            <Card key={indicator.title}>
              <CardHeader className="flex-row items-start justify-between gap-3">
                <CardTitle>{indicator.title}</CardTitle>
                <Icon
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 text-nova-accent-dark"
                />
              </CardHeader>
              <CardContent>
                <p className="text-base font-semibold text-nova-ink">
                  {indicator.value}
                </p>
                <CardDescription className="mt-1">
                  {indicator.detail}
                </CardDescription>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </section>
  )
}
