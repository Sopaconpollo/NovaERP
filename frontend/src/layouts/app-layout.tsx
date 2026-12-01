import { useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { Brand } from '../components/brand'
import { ConnectivityIndicator } from '../components/connectivity-indicator'
import { Button } from '../components/ui/button'
import { homeNavItem, navSections } from '../lib/navigation'
import { cn } from '../lib/utils'
import type { NavItem } from '../types/navigation'

function NavigationContent({
  id,
  onNavigate,
}: {
  id: string
  onNavigate?: () => void
}) {
  return (
    <nav id={id} aria-label="Navegación principal" className="space-y-6">
      <NavLinkItem item={homeNavItem} onNavigate={onNavigate} />
      {navSections.map((section) => (
        <div key={section.title}>
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-nova-muted">
            {section.title}
          </p>
          <ul className="space-y-1">
            {section.items.map((item) => (
              <li key={item.to}>
                <NavLinkItem item={item} onNavigate={onNavigate} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

function NavLinkItem({
  item,
  onNavigate,
}: {
  item: NavItem
  onNavigate?: () => void
}) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      end={item.to === '/'}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
          isActive
            ? 'bg-nova-accent/15 text-nova-accent-dark'
            : 'text-nova-ink hover:bg-nova-ink/5',
        )
      }
    >
      <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
      <span>{item.label}</span>
    </NavLink>
  )
}

export function AppLayout() {
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)
  const menu = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const main = useRef<HTMLElement>(null)

  function closeMenu() {
    menu.current?.close()
    trigger.current?.focus()
  }

  function navigateFromMenu() {
    menu.current?.close()
    main.current?.focus()
  }

  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname
      if (menu.current?.open) menu.current.close()
      main.current?.focus()
    }
  }, [pathname])

  useEffect(() => {
    const desktop = window.matchMedia?.('(min-width: 48rem)')
    function closeOnDesktop(event: MediaQueryListEvent) {
      if (event.matches && menu.current?.open) navigateFromMenu()
    }
    desktop?.addEventListener('change', closeOnDesktop)
    return () => desktop?.removeEventListener('change', closeOnDesktop)
  }, [])

  return (
    <div className="min-h-screen bg-nova-surface">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow"
      >
        Saltar al contenido principal
      </a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-nova-muted/20 bg-white px-4 py-6 md:flex">
        <Brand className="px-2" />
        <div className="mt-8 flex-1 overflow-y-auto">
          <NavigationContent id="sidebar-navigation-desktop" />
        </div>
        <p className="px-3 pt-4 text-xs text-nova-muted">
          Versión preliminar sin datos reales
        </p>
      </aside>

      <dialog
        ref={menu}
        id="sidebar-navigation-mobile"
        aria-label="Menú de navegación"
        onCancel={(event) => {
          event.preventDefault()
          closeMenu()
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMenu()
        }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-transparent backdrop:bg-nova-ink/50 md:hidden"
      >
        <div className="flex h-full w-72 max-w-[85vw] flex-col bg-white px-4 py-6 shadow-xl">
          <div className="flex items-center justify-between px-2">
            <Brand compact />
            <Button
              autoFocus
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Cerrar menú"
              onClick={closeMenu}
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </Button>
          </div>
          <div className="mt-6 flex-1 overflow-y-auto">
            <NavigationContent
              id="sidebar-navigation-mobile-links"
              onNavigate={navigateFromMenu}
            />
          </div>
        </div>
      </dialog>

      <div className="md:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-nova-muted/20 bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Abrir menú de navegación"
              aria-haspopup="dialog"
              aria-controls="sidebar-navigation-mobile"
              onClick={(event) => {
                trigger.current = event.currentTarget
                menu.current?.showModal()
              }}
            >
              <Menu aria-hidden="true" className="h-5 w-5" />
            </Button>
            <div className="md:hidden">
              <Brand compact />
            </div>
            <p className="hidden text-base font-semibold text-nova-ink sm:block">
              Panel de gestión
            </p>
          </div>
          <ConnectivityIndicator />
        </header>

        <main ref={main} id="contenido-principal" tabIndex={-1} className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <Outlet />
        </main>

        <footer className="border-t border-nova-muted/20 px-6 py-5 text-center text-xs text-nova-muted">
          NovaERP · Identidad visual provisional · Sin operaciones financieras reales
        </footer>
      </div>
    </div>
  )
}
