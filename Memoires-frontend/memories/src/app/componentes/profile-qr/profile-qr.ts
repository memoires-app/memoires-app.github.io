import { Component, DestroyRef, ElementRef, afterNextRender, computed, effect, inject, input, untracked, viewChild } from '@angular/core'
import { MotorRosal } from './motor-rosal'

/**
 * QR como rosal (dis-094 y dis-081): los módulos son hojas y rosas sobre tallos
 * que crecen desde una raíz. Se arma al entrar en pantalla, se reinicia al salir,
 * se mueve en reposo y reacciona al cursor, al toque y al teclado. Debajo va el
 * enlace en texto para quien no puede escanearlo.
 */
@Component({
  selector: 'app-profile-qr',
  styleUrl: './profile-qr.css',
  templateUrl: './profile-qr.html',
  host: { class: 'block' },
})
export class ProfileQr {
  readonly url = input.required<string>()
  readonly label = input('Código QR de tu perfil')

  protected readonly etiqueta = computed(() => `${this.label()}: ${this.url()}`)
  protected readonly corto = computed(() =>
    this.url()
      .replace(/^https?:\/\//, '')
      .replace(/\/?#?\/?$/, ''),
  )
  /** El enlace corta en las diagonales, no a media palabra */
  protected readonly partes = computed(() => this.corto().split('/'))
  private readonly lienzo = viewChild.required<ElementRef<HTMLCanvasElement>>('lienzo')
  private motor: MotorRosal | null = null

  constructor() {
    afterNextRender(() => {
      this.motor = new MotorRosal(
        this.lienzo().nativeElement,
        untracked(() => this.url()),
      )
    })
    effect(() => {
      const url = this.url()
      this.motor?.cambiarUrl(url)
    })
    inject(DestroyRef).onDestroy(() => this.motor?.destruir())
  }
}
