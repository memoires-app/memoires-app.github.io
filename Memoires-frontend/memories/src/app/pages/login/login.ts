import { Component, Injector, inject, signal } from '@angular/core'
import { HttpErrorResponse } from '@angular/common/http'
import { Sincronizacion } from '../../servicios/sincronizacion'
import { FormsModule } from '@angular/forms'
import { Router, RouterLink } from '@angular/router'
import { AppStore } from '../../servicios/app-store'
import { AuthFrame } from '../../componentes/auth-frame/auth-frame'

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink, AuthFrame],
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  protected readonly store = inject(AppStore)
  private readonly router = inject(Router)

  private readonly injector = inject(Injector)

  // En la demostración el formulario llega lleno; con la API real, vacío
  protected readonly email = signal(this.store.demo ? 'ana@correo.mx' : '')
  protected readonly password = signal(this.store.demo ? 'demo1234' : '')
  protected readonly error = signal('')
  protected readonly enviando = signal(false)

  /** Demostración: cuenta lista de André, con un chat con Arleth */
  protected entrarComoAndre() {
    this.store.entrarComoAndre()
    void this.router.navigateByUrl('/app/descubre')
  }

  protected async submit() {
    if (!/^\S+@\S+\.\S+$/.test(this.email())) return this.error.set('Escribe un correo válido, por ejemplo nombre@correo.mx.')
    if (this.password().length < 8) return this.error.set('La contraseña debe tener al menos 8 caracteres.')
    if (this.store.demo) {
      this.store.login(this.email())
      return void this.router.navigateByUrl('/app/descubre')
    }
    this.error.set('')
    this.enviando.set(true)
    try {
      await this.injector.get(Sincronizacion).entrar(this.email(), this.password())
      void this.router.navigateByUrl(this.store.rol() === 'admin' ? '/admin' : '/app/descubre')
    } catch (e) {
      this.error.set(e instanceof HttpErrorResponse && e.status === 401 ? 'El correo o la contraseña no coinciden.' : 'No se pudo entrar. Intenta de nuevo.')
    } finally {
      this.enviando.set(false)
    }
  }
}
