import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from './router'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('Navegación de NovaERP', () => {
  it('muestra el inicio y permite navegar a un módulo', () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 503 })))
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: 'Bienvenido a NovaERP' }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('link', { name: 'Ventas' }))

    expect(screen.getByRole('heading', { name: 'Ventas' })).toBeInTheDocument()
    expect(screen.getByText('Módulo en desarrollo')).toBeInTheDocument()
  })

  it.each(['/ventas', '/ventas/', '/VENTAS'])('resuelve %s a Ventas', (path) => {
    function CurrentLocation() {
      const { pathname, search, hash } = useLocation()
      return <output aria-label="URL actual">{pathname + search + hash}</output>
    }

    render(
      <MemoryRouter initialEntries={[`${path}?vista=general#modulo`]}>
        <AppRoutes />
        <CurrentLocation />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { level: 1, name: 'Ventas' })).toBeInTheDocument()
    expect(screen.getByLabelText('URL actual')).toHaveTextContent('/ventas?vista=general#modulo')
  })

  it('muestra la página de ruta inexistente dentro del layout', () => {
    render(
      <MemoryRouter initialEntries={['/ruta-inexistente']}>
        <AppRoutes />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { level: 1, name: 'Página no encontrada' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ir al inicio' })).toHaveAttribute(
      'href',
      '/',
    )
  })
})
