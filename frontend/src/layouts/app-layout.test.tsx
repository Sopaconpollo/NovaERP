import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { AppRoutes } from '../app/router'
import { AppLayout } from './app-layout'

afterEach(cleanup)

describe('AppLayout', () => {
  it('renderiza la marca, la navegación y la barra superior', () => {
    render(
      <MemoryRouter>
        <AppLayout />
      </MemoryRouter>,
    )

    expect(screen.getAllByText('NovaERP').length).toBeGreaterThan(0)
    expect(
      screen.getAllByRole('navigation', { name: 'Navegación principal' }).length,
    ).toBeGreaterThan(0)
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByText('Panel de gestión')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Abrir menú de navegación' }),
    ).toHaveAttribute('aria-haspopup', 'dialog')
  })
})

function openMobileMenu() {
  const trigger = screen.getByRole('button', { name: 'Abrir menú de navegación' })
  const dialog = document.querySelector('dialog')!
  const close = dialog.querySelector('button')!
  // jsdom does not implement the browser's modal focus and keyboard behavior.
  dialog.showModal = () => {
    dialog.open = true
    close.focus()
  }
  dialog.close = () => {
    dialog.open = false
  }
  trigger.focus()
  fireEvent.click(trigger)
  return { trigger, dialog, close }
}

describe('Foco del menú móvil', () => {
  it('devuelve el foco al disparador cuando el navegador cancela el diálogo con Escape', () => {
    render(<MemoryRouter><AppLayout /></MemoryRouter>)
    const { trigger, dialog, close } = openMobileMenu()

    expect(close).toHaveFocus()
    fireEvent(dialog, new Event('cancel', { cancelable: true }))
    expect(dialog).not.toHaveAttribute('open')
    expect(trigger).toHaveFocus()
  })

  it('cierra el diálogo y enfoca el contenido tras seleccionar un módulo', () => {
    render(<MemoryRouter><AppRoutes /></MemoryRouter>)
    const { dialog } = openMobileMenu()

    fireEvent.click(within(dialog).getByRole('link', { name: 'Ventas' }))
    expect(dialog).not.toHaveAttribute('open')
    expect(screen.getByRole('main')).toHaveFocus()
    expect(screen.getByRole('heading', { level: 1, name: 'Ventas' })).toBeInTheDocument()
  })
})
