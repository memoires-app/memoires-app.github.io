import { Component, inject, input } from '@angular/core'
import { AppStore } from '../../servicios/app-store'
import { Router, RouterLink } from '@angular/router'
import { Mando } from '../../servicios/mando'
import { ThemeService } from '../../servicios/theme'
import type { NavItem } from '../../modelos/navegacion'
import { Icon } from '../icon/icon'

/**
 * Dock inferior (celular): dos destinos a cada lado y al centro el botón elevado
 * "Conectar", del color de la intención. Dispara la acción principal de la pantalla
 * o, si no hay, lleva a Descubre. Encima, a la derecha, buscar (paleta con ajustes,
 * plan y salir) y el cambio de tema, que en celular no tienen la barra de mando.
 */
@Component({
  selector: 'app-dock',
  imports: [RouterLink, Icon],
  styleUrl: './dock.css',
  templateUrl: './dock.html',
})
export class Dock {
  readonly items = input.required<NavItem[]>()
  readonly active = input.required<number>()

  protected readonly mando = inject(Mando)
  protected readonly store = inject(AppStore)
  protected readonly theme = inject(ThemeService)
  private readonly router = inject(Router)

  protected conectar() {
    const a = this.mando.accion()
    if (a) a.run()
    else this.router.navigateByUrl('/app/descubre')
  }
}
