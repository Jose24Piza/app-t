import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './auth.guard';


const routes: Routes = [
  // Direccion predeterminada
  {
    path: '',
    redirectTo: 'inicio',
    pathMatch: 'full'
  },
  // Ruteo
  {
    path: 'catalogo',
    loadChildren: () => import('./catalogo/catalogo.module').then(m => m.CatalogoPageModule)
  },
  {
    path: 'propiedad/:clave',
    loadChildren: () => import('./propiedad/propiedad.module').then(m => m.PropiedadPageModule)
  },
  {
    path: 'inicio',
    loadChildren: () => import('./inicio/inicio.module').then(m => m.InicioPageModule)
  },
  {
    path: 'dudas',
    loadChildren: () => import('./dudas/dudas.module').then(m => m.DudasPageModule)
  },
  {
    path: 'proceso',
    loadChildren: () => import('./proceso/proceso.module').then(m => m.ProcesoPageModule)
  },
  {
    path: 'contacto',
    loadChildren: () => import('./contacto/contacto.module').then(m => m.ContactoPageModule)
  },
  {
    path: 'terminos',
    loadChildren: () => import('./terminos/terminos.module').then(m => m.TerminosPageModule)
  },
  {
    path: 'administrar',
    loadChildren: () => import('./administrar/administrar.module').then(m => m.AdministrarPageModule),
    canActivate: [AuthGuard]  // Aplica el AuthGuard a esta ruta
  },
  {
    path: 'editar/:clave',
    loadChildren: () => import('./editar/editar.module').then(m => m.EditarPageModule),
    canActivate: [AuthGuard]  // Aplica el AuthGuard a esta ruta
  },
  {
    path: 'agregar',
    loadChildren: () => import('./agregar/agregar.module').then(m => m.AgregarPageModule),
    canActivate: [AuthGuard]  // Aplica el AuthGuard a esta ruta
  },
  {
    path: 'conocenos',
    loadChildren: () => import('./conocenos/conocenos.module').then(m => m.ConocenosPageModule)
  },
  {
    path: 'servicios',
    loadChildren: () => import('./servicios/servicios.module').then(m => m.ServiciosPageModule)
  },
  {
    path: 'regis',
    loadChildren: () => import('./regis/regis.module').then(m => m.RegisPageModule),
    canActivate: [AuthGuard]  // Aplica el AuthGuard a esta ruta

  },
  {
    path: 'logis',
    loadChildren: () => import('./logis/logis.module').then(m => m.LogisPageModule)
  },
  {
    path: 'ficha-tecnica/:clave',
    loadChildren: () => import('./ficha-tecnica/ficha-tecnica.module').then( m => m.FichaTecnicaPageModule)
  },
  {
    path: 'aviso',
    loadChildren: () => import('./aviso/aviso.module').then( m => m.AvisoPageModule)
  },
  {
    path: '**',
    redirectTo: 'inicio'
  },




];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}