
import { Routes } from '@angular/router';

import { Home } from './home/home';

export const routes: Routes = [

  {
    path: '',
    component: Home,
    pathMatch: 'full'
  },

  {
    path: 'institucional',
    loadComponent: () =>
      import('./institucional/institucional')
        .then(m => m.Institucional)
  },

  {
    path: 'afiliados',
    loadComponent: () =>
      import('./afiliados/afiliados')
        .then(m => m.Afiliados)
  },

  {
    path: 'consejerias',
    loadComponent: () =>
      import('./consejerias/consejerias')
        .then(m => m.Consejerias)
  },

  {
    path: 'solicitudes',
    loadComponent: () =>
      import('./solicitudes/solicitudes')
        .then(m => m.Solicitudes)
  },

  {
    path: 'noticias',
    loadComponent: () =>
      import('./noticias/noticias')
        .then(m => m.Noticias)
  },

  {
    path: 'multimedia',
    loadComponent: () =>
      import('./multimedia/multimedia')
        .then(m => m.Multimedia)
  },

  {
    path: 'contacto',
    loadComponent: () =>
      import('./contacto/contacto')
        .then(m => m.Contacto)
  },

  {
    path: '**',
    redirectTo: ''
  }
];
