import { HttpErrorResponse } from '@angular/common/http'
import { Component, inject, input, output, signal } from '@angular/core'
import { AppStore } from '../../servicios/app-store'
import { Usuarios } from '../../servicios/usuarios'
import { Modal } from '../modal/modal'
import { Seal } from '../seal/seal'

@Component({
  selector: 'app-verify-sheet',
  imports: [Modal, Seal],
  template: `
    <app-modal title="Verifica tu edad e identidad" (closed)="closed.emit()">
      @if (store.verified()) {
        <div class="flex flex-col items-center py-4 text-center" role="status">
          <app-seal kind="verified" size="lg" />
          <p class="mt-4 text-xl font-extrabold">Perfil verificado</p>
          <p class="mt-1 text-ink-2">Persona confirmó que la verificación se completó correctamente.</p>
          <button class="btn btn-primary mt-6 w-full" (click)="closed.emit()">Listo</button>
        </div>
      } @else {
        <p class="lema">INE y prueba de vida</p>
        <p class="mt-1 text-ink-2">Un proveedor seguro revisa el documento, confirma que tienes 18 años o más y compara la selfie en vivo. El proveedor procesa las imágenes; la app guarda solo el resultado.</p>
        @if (store.demo) { <p class="mt-3 text-sm text-ink-2">Modo de demostración: la verificación no es real y no debe usarse para conectar en producción.</p> }
        @if (error()) { <p class="mt-3 text-sm text-danger" role="alert">{{ error() }}</p> }
        <p class="mt-3 text-sm text-ink-2">Puedes seguir con tu registro sin verificar ahora. Podrás volver a intentarlo después; mientras Persona no confirme que la verificación se completó o aprobó, no podrás conectar ni aparecer en Descubre.</p>
        <button class="btn btn-primary mt-6 w-full" [disabled]="ocupado()" (click)="iniciar()">{{ ocupado() ? 'Abriendo verificación…' : 'Continuar con verificación' }}</button>
        <button class="btn btn-ghost mt-2 w-full" (click)="closed.emit()">Seguir sin verificar</button>
      }
    </app-modal>
  `,
  styles: `
    .lema { font-size: 1.125rem; font-weight: 800; }
  `,
})
export class VerifySheet {
  readonly nivel = input<'selfie' | 'id'>('selfie')
  readonly closed = output<void>()
  protected readonly store = inject(AppStore)
  private readonly usuarios = inject(Usuarios)
  protected readonly ocupado = signal(false)
  protected readonly error = signal('')

  protected async iniciar() {
    if (this.store.demo) {
      this.store.verify()
      return
    }
    this.ocupado.set(true)
    this.error.set('')
    try {
      const result = await this.usuarios.iniciarVerificacion()
      if (result.verified) return
      if (!result.url) throw new Error('No se recibió una URL de verificación.')
      window.location.assign(result.url)
    } catch (error) {
      const detail = error instanceof HttpErrorResponse && typeof error.error?.error === 'string'
        ? error.error.error
        : null
      this.error.set(detail ?? 'No pudimos iniciar la verificacion. Intentalo de nuevo o sigue sin verificar por ahora.')
      this.ocupado.set(false)
    }
  }
}
