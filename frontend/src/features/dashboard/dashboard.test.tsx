import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Dashboard } from './dashboard'

describe('Dashboard', () => {
  it('presenta estados vacíos sin cifras ficticias', () => {
    render(<Dashboard />)

    expect(
      screen.getByRole('heading', { name: 'Indicadores generales' }),
    ).toBeInTheDocument()
    expect(screen.getAllByText('Sin datos disponibles').length).toBeGreaterThanOrEqual(3)
    expect(
      screen.getByText('Aún no hay actividad registrada'),
    ).toBeInTheDocument()
    expect(screen.getByText('Sin alertas por ahora')).toBeInTheDocument()
    expect(screen.queryByText(/\$\s?\d/)).not.toBeInTheDocument()
  })
})
