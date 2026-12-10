import { Service, inject } from '@angular/core'
import { Api } from './api'

/** Suscripciones Stripe y PayPal: los precios los determina el servidor. */
@Service()
export class Pagos {
  private readonly api = inject(Api)

  actual() {
    return this.api.get<{ tier: 'free' | 'grand' | 'lucidite'; subscription: { tier: string; expires_at: string; status: string } | null }>('/billing/current')
  }

  cancelar() {
    return this.api.post('/billing/current/cancel')
  }

  crearOrden(tier: 'grand' | 'lucidite') {
    return this.api.post<{ id: string; status: string; approveUrl: string | null }>('/billing/paypal/orders', { tier }, { 'Idempotency-Key': crypto.randomUUID() })
  }

  capturar(ordenId: string) {
    return this.api.post<{ tier?: string }>(`/billing/paypal/orders/${encodeURIComponent(ordenId)}/capture`)
  }

  crearStripeCheckout(tier: 'grand' | 'lucidite') {
    return this.api.post<{ id: string; url: string }>(
      '/billing/stripe/checkout',
      { tier },
      { 'Idempotency-Key': crypto.randomUUID() },
    )
  }

  confirmarStripeCheckout(sessionId: string) {
    return this.api.get<{ status?: string; tier?: string }>(`/billing/stripe/checkout/${encodeURIComponent(sessionId)}`)
  }

  portalStripe() {
    return this.api.post<{ url: string }>('/billing/stripe/portal')
  }
}
