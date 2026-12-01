import {
  BarChart3,
  Boxes,
  FileText,
  Home,
  ReceiptText,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Users,
  Wallet,
} from 'lucide-react'
import type { NavItem, NavSection } from '../types/navigation'

export const homeNavItem: NavItem = {
  label: 'Inicio',
  to: '/',
  icon: Home,
  description: 'Panel general de la empresa.',
  submodules: [],
}

export const navSections: NavSection[] = [
  {
    title: 'Operaciones',
    items: [
      {
        label: 'Ventas',
        to: '/ventas',
        icon: ShoppingCart,
        description: 'Cotizaciones, pedidos, remisiones y proformas no fiscales.',
        submodules: [
          { title: 'Cotizaciones comerciales', description: 'Documentos de oferta comercial.' },
          { title: 'Órdenes de venta', description: 'Pedidos confirmados por el cliente.' },
          { title: 'Remisiones', description: 'Salidas de mercancía.' },
          {
            title: 'Proformas no fiscales',
            description: 'No válidas como factura de venta.',
          },
        ],
      },
      {
        label: 'Compras',
        to: '/compras',
        icon: ShoppingBag,
        description: 'Pedidos a proveedores, compras y gastos.',
        submodules: [
          { title: 'Órdenes de compra', description: 'Solicitudes al proveedor.' },
          { title: 'Compras y gastos', description: 'Registro de egresos.' },
          { title: 'Proveedores', description: 'Directorio de proveedores.' },
        ],
      },
      {
        label: 'Inventario',
        to: '/inventario',
        icon: Boxes,
        description: 'Productos, bodegas y movimientos de Kardex.',
        submodules: [
          { title: 'Productos y servicios', description: 'Catálogo interno.' },
          { title: 'Bodegas', description: 'Ubicaciones de almacenamiento.' },
          { title: 'Kardex', description: 'Trazabilidad de movimientos.' },
        ],
      },
      {
        label: 'Contactos',
        to: '/contactos',
        icon: Users,
        description: 'Clientes y proveedores de la empresa.',
        submodules: [
          { title: 'Clientes', description: 'Directorio de clientes.' },
          { title: 'Proveedores', description: 'Directorio de proveedores.' },
        ],
      },
    ],
  },
  {
    title: 'Gestión',
    items: [
      {
        label: 'Finanzas',
        to: '/finanzas',
        icon: Wallet,
        description: 'Cartera, tesorería y estados de cuenta.',
        submodules: [
          { title: 'Cuentas por cobrar', description: 'Saldos a favor de la empresa.' },
          { title: 'Cuentas por pagar', description: 'Saldos con proveedores.' },
          { title: 'Pagos parciales y anticipos', description: 'Aplicación de abonos.' },
          { title: 'Caja y bancos', description: 'Movimientos de dinero.' },
          { title: 'Estados de cuenta', description: 'Consolidado por cuenta.' },
        ],
      },
      {
        label: 'Impuestos',
        to: '/impuestos',
        icon: ReceiptText,
        description: 'Asistencia tributaria colombiana como estimación.',
        submodules: [
          { title: 'Asistencia tributaria', description: 'Estimaciones sujetas a revisión profesional.' },
          { title: 'Reglas por vigencia', description: 'Parámetros versionados por fecha.' },
        ],
      },
      {
        label: 'Documentos',
        to: '/documentos',
        icon: FileText,
        description: 'Gestión documental y facturas de sistemas externos.',
        submodules: [
          { title: 'Gestión documental', description: 'Archivos y soportes.' },
          { title: 'Facturas externas', description: 'Registro de facturas emitidas por terceros.' },
        ],
      },
      {
        label: 'Reportes',
        to: '/reportes',
        icon: BarChart3,
        description: 'Reportes administrativos y exportación para el contador.',
        submodules: [
          { title: 'Reportes administrativos', description: 'No son estados financieros certificados.' },
          { title: 'Exportación para el contador', description: 'Portabilidad de la información.' },
          { title: 'Portal del contador', description: 'Acceso delegado y autorizado.' },
        ],
      },
    ],
  },
  {
    title: 'Sistema',
    items: [
      {
        label: 'Configuración',
        to: '/configuracion',
        icon: Settings,
        description: 'Empresas, usuarios, roles y permisos.',
        submodules: [
          { title: 'Empresas', description: 'Aislamiento de información entre empresas.' },
          { title: 'Usuarios', description: 'Cuentas de acceso.' },
          { title: 'Roles y permisos', description: 'Autorización en el servidor.' },
        ],
      },
    ],
  },
]

export const allNavItems: NavItem[] = [homeNavItem, ...navSections.flatMap((section) => section.items)]

export function findNavItem(pathname: string): NavItem | undefined {
  const canonicalPath = pathname.replace(/\/+$/, '').toLowerCase() || '/'
  return allNavItems.find((item) => item.to === canonicalPath)
}
