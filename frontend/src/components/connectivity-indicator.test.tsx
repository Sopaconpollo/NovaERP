import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ConnectivityIndicator } from './connectivity-indicator'

describe('ConnectivityIndicator', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('indica que la aplicación está en línea', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true)
    render(<ConnectivityIndicator />)
    expect(screen.getByText('En línea')).toBeInTheDocument()
  })

  it('advierte que no hay conexión y que no operará financieramente', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    render(<ConnectivityIndicator />)
    expect(screen.getByText('Sin conexión')).toBeInTheDocument()
    expect(
      screen.getByText(/operaciones financieras no están disponibles sin conexión/i),
    ).toBeInTheDocument()
  })
})
