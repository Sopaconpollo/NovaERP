import { StrictMode } from 'react'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ConnectivityIndicator } from '../../components/connectivity-indicator'
import { ApiHealthStatus } from './api-health-status'

const fetchRequest = vi.fn<typeof fetch>()
const healthResponse = () => Response.json({
  status: 'ok',
  service: 'novaerp-api',
  version: '0.1.0',
  timestamp: '2026-12-03T00:00:00.000Z',
})
const apiStatus = () => within(screen.getByRole('status', { name: 'Disponibilidad de la API' }))

beforeEach(() => {
  fetchRequest.mockReset()
  vi.stubGlobal('fetch', fetchRequest)
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('Estado de la API', () => {
  it('descarta la primera solicitud al repetir el efecto en StrictMode', async () => {
    const first = Promise.withResolvers<Response>()
    fetchRequest.mockReturnValueOnce(first.promise).mockResolvedValueOnce(healthResponse())
    render(<StrictMode><ApiHealthStatus /></StrictMode>)

    expect(fetchRequest).toHaveBeenCalledTimes(2)
    expect(fetchRequest.mock.calls[0]?.[1]?.signal?.aborted).toBe(true)
    first.resolve(Response.json({}, { status: 503 }))
    expect(await apiStatus().findByText('Disponible')).toBeVisible()
  })

  it('reintenta manualmente después de un fallo y anuncia la respuesta válida', async () => {
    const retry = Promise.withResolvers<Response>()
    fetchRequest.mockRejectedValueOnce(new TypeError('mensaje privado')).mockReturnValueOnce(retry.promise)
    render(<ApiHealthStatus />)

    expect(apiStatus().getByText('Verificando')).toBeVisible()
    expect(await apiStatus().findByText('No disponible')).toBeVisible()
    expect(screen.queryByText('mensaje privado')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Volver a comprobar la API' }))
    expect(apiStatus().getByText('Verificando')).toBeVisible()
    retry.resolve(healthResponse())
    expect(await apiStatus().findByText('Disponible')).toBeVisible()
  })

  it('muestra una posible reactivación en línea sin iniciar otro intento', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true)
    fetchRequest.mockResolvedValueOnce(new Response('<html></html>', {
      headers: { 'Content-Type': 'text/html' },
    }))
    render(<ApiHealthStatus />)

    expect(await apiStatus().findByText(/Si el servidor estuvo inactivo/)).toBeVisible()
    expect(fetchRequest).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Volver a comprobar la API' })).toBeEnabled()
  })

  it('omite el aviso de reactivación cuando el navegador está sin conexión', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    fetchRequest.mockRejectedValueOnce(new TypeError('network down'))
    render(<><ConnectivityIndicator /><ApiHealthStatus /></>)

    expect(await apiStatus().findByText('No disponible')).toBeVisible()
    expect(screen.getByText('Sin conexión')).toBeVisible()
    expect(apiStatus().queryByText(/Si el servidor estuvo inactivo/)).not.toBeInTheDocument()
  })

  it('mantiene la conectividad del navegador separada y descarta un éxito anterior al caer la red', async () => {
    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    const retry = Promise.withResolvers<Response>()
    fetchRequest.mockResolvedValueOnce(healthResponse()).mockReturnValueOnce(retry.promise)
    render(<><ConnectivityIndicator /><ApiHealthStatus /></>)

    expect(screen.getByText('Sin conexión')).toBeVisible()
    expect(await apiStatus().findByText('Disponible')).toBeVisible()

    online.mockReturnValue(true)
    fireEvent(window, new Event('online'))
    expect(screen.getByText('En línea')).toBeVisible()
    expect(apiStatus().getByText('Verificando')).toBeVisible()
    expect(apiStatus().queryByText('Disponible')).not.toBeInTheDocument()
    retry.reject(new TypeError('network down'))
    expect(await apiStatus().findByText('No disponible')).toBeVisible()
  })

  it('cancela al desmontar y omite la respuesta obsoleta de un intento reemplazado', async () => {
    const first = Promise.withResolvers<Response>()
    const second = Promise.withResolvers<Response>()
    const third = Promise.withResolvers<Response>()
    fetchRequest.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise)
      .mockReturnValueOnce(third.promise)
    const ui = render(<ApiHealthStatus />)
    const retry = screen.getByRole('button', { name: 'Volver a comprobar la API' })
    fireEvent.click(retry)
    expect(fetchRequest.mock.calls[0]?.[1]?.signal?.aborted).toBe(true)
    first.resolve(healthResponse())
    second.resolve(Response.json({}, { status: 503 }))
    expect(await apiStatus().findByText('No disponible')).toBeVisible()

    fireEvent.click(retry)
    ui.unmount()
    expect(fetchRequest.mock.calls[2]?.[1]?.signal?.aborted).toBe(true)
    third.resolve(healthResponse())
  })
})
