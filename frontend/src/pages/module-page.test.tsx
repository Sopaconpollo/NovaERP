import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '../app/router'

describe('Módulos pendientes', () => {
  it('muestra el estado de desarrollo y los submódulos como próximamente', () => {
    render(
      <MemoryRouter initialEntries={['/ventas']}>
        <AppRoutes />
      </MemoryRouter>,
    )

    expect(screen.getByText('Módulo en desarrollo')).toBeInTheDocument()
    expect(screen.getAllByText('Próximamente')).toHaveLength(4)
    expect(screen.getByText('Proformas no fiscales')).toBeInTheDocument()
    expect(
      screen.getByText(/no se realizan operaciones reales/i),
    ).toBeInTheDocument()
  })
})
