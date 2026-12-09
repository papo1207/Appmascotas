import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonLabel,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonContent,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonBadge,
    IonSpinner,
    IonIcon,
    IonFooter,
  ],
})
export class AdminPage implements OnInit {
  usuario: any = null;
  pestana: string = 'PUBLICACIONES';
  filtroEstatus: string = 'ACTIVO';
  textoBuscar: string = '';

  listaPublicaciones: any[] = [];
  listaUsuarios: any[] = [];

  cargando: boolean = false;
  mensaje: string = '';
  error: string = '';

  urlBase: string = 'https://api-mascotas-5d5k.onrender.com';

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) { }

  ngOnInit() {
    this.verificarAdmin();
    this.cargarDatos();
  }

  ionViewWillEnter() {
    this.verificarAdmin();
    this.cargarDatos();
  }

  verificarAdmin() {
    const datos = localStorage.getItem('usuario');
    if (!datos) {
      this.router.navigate(['/login']);
      return;
    }

    this.usuario = JSON.parse(datos);
    if (!this.usuario || this.usuario.rol !== 'ADMIN') {
      this.router.navigate(['/home']);
    }
  }

  cambiarPestana(nuevaPestana: string) {
    this.pestana = nuevaPestana;
    this.textoBuscar = '';
    this.mensaje = '';
    this.error = '';
    this.cargarDatos();
  }

  cambiarFiltroEstatus(event: any) {
    this.filtroEstatus = event.detail.value;
    this.cargarPublicaciones();
  }

  buscar(event: any) {
    this.textoBuscar = event.target.value || '';
    this.cargarDatos();
  }

  cargarDatos() {
    if (!this.usuario || this.usuario.rol !== 'ADMIN') {
      return;
    }

    if (this.pestana === 'PUBLICACIONES') {
      this.cargarPublicaciones();
    } else {
      this.cargarUsuarios();
    }
  }

  cargarPublicaciones() {
    this.cargando = true;
    this.error = '';

    const estatusParam = this.filtroEstatus === 'TODOS' ? '' : this.filtroEstatus;
    const url = `${this.urlBase}/listar_admin_mascotas.php?admin_id=${this.usuario.id}&estatus=${estatusParam}&buscar=${encodeURIComponent(this.textoBuscar)}`;

    this.http.get<any>(url).subscribe({
      next: (data) => {
        this.listaPublicaciones = data.mascotas || [];
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.cargando = false;
        this.error = err.error?.message || 'Error al cargar publicaciones.';
        this.cdr.detectChanges();
      },
    });
  }

  cargarUsuarios() {
    this.cargando = true;
    this.error = '';

    const url = `${this.urlBase}/listar_usuarios.php?admin_id=${this.usuario.id}&buscar=${encodeURIComponent(this.textoBuscar)}`;

    this.http.get<any>(url).subscribe({
      next: (data) => {
        this.listaUsuarios = data.usuarios || [];
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.cargando = false;
        this.error = err.error?.message || 'Error al cargar usuarios.';
        this.cdr.detectChanges();
      },
    });
  }

  cambiarEstatusPublicacion(mascota: any, nuevoEstatus: string) {
    this.http
      .post<any>(`${this.urlBase}/cambiar_estatus_mascota.php`, {
        id: mascota.id,
        usuario_id: this.usuario.id,
        estatus: nuevoEstatus,
      })
      .subscribe({
        next: (data) => {
          this.mensaje = data.message || `Estatus actualizado a ${nuevoEstatus}.`;
          this.error = '';
          this.cargarPublicaciones();
        },
        error: (err) => {
          this.error = err.error?.message || 'No se pudo cambiar el estatus.';
          this.cdr.detectChanges();
        },
      });
  }

  cambiarEstadoUsuario(user: any, nuevoEstado: string) {
    this.http
      .post<any>(`${this.urlBase}/cambiar_estado_usuario.php`, {
        admin_id: this.usuario.id,
        usuario_id: user.id,
        estado: nuevoEstado,
      })
      .subscribe({
        next: (data) => {
          this.mensaje = data.message || `Usuario actualizado a ${nuevoEstado}.`;
          this.error = '';
          this.cargarUsuarios();
        },
        error: (err) => {
          this.error = err.error?.message || 'No se pudo cambiar el estado del usuario.';
          this.cdr.detectChanges();
        },
      });
  }

  cerrarSesion() {
    localStorage.removeItem('usuario');
    this.usuario = null;
    this.router.navigate(['/home']);
  }
}
