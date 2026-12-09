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
  IonCol,
  IonContent,
  IonFab,
  IonFabButton,
  IonFooter,
  IonGrid,
  IonHeader,
  IonIcon,
  IonRow,
  IonSearchbar,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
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
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonBadge,
    IonSpinner,
    IonText,
    IonFab,
    IonFabButton,
    IonIcon,
    IonFooter,
  ],
})
export class HomePage implements OnInit {
  usuario: any = null;
  listaMascotas: any[] = [];
  misPublicaciones: any[] = [];
  pestana: string = 'PERDIDO';
  textoBuscar: string = '';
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
    this.verificarSesion();
    this.cargarContenido();
  }

  ionViewWillEnter() {
    this.verificarSesion();
    this.cargarContenido();
  }

  verificarSesion() {
    const datos = localStorage.getItem('usuario');
    if (datos) {
      this.usuario = JSON.parse(datos);
      if (this.usuario && this.usuario.rol === 'ADMIN') {
        this.router.navigate(['/admin']);
      }
    } else {
      this.usuario = null;
    }
  }

  cambiarPestana(nuevaPestana: string) {
    this.pestana = nuevaPestana;
    this.mensaje = '';
    this.error = '';
    this.cargarContenido();
  }

  cargarContenido() {
    if (this.pestana === 'MIS_POSTS') {
      this.cargarMisPublicaciones();
    } else {
      this.cargarMascotas();
    }
  }

  buscarMascotas(event: any) {
    this.textoBuscar = event.target.value || '';
    this.cargarMascotas();
  }

  cargarMascotas() {
    this.cargando = true;
    this.error = '';

    const url = `${this.urlBase}/listar_mascotas.php?tipo=${this.pestana}&buscar=${encodeURIComponent(this.textoBuscar)}`;

    this.http.get<any>(url).subscribe({
      next: (data) => {
        this.listaMascotas = data.mascotas || [];
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar mascotas:', err);
        this.cargando = false;
        this.error = 'No se pudieron cargar las publicaciones del servidor.';
        this.cdr.detectChanges();
      },
    });
  }

  cargarMisPublicaciones() {
    if (!this.usuario) {
      this.misPublicaciones = [];
      return;
    }

    this.cargando = true;
    this.error = '';

    this.http.get<any>(`${this.urlBase}/mis_publicaciones.php?usuario_id=${this.usuario.id}`).subscribe({
      next: (data) => {
        this.misPublicaciones = data.mascotas || [];
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.cargando = false;
        if (err.status === 403) {
          localStorage.removeItem('usuario');
          this.usuario = null;
          this.misPublicaciones = [];
          this.error = 'Tu cuenta está suspendida o inactiva.';
        } else {
          this.error = 'Error al cargar tus publicaciones.';
        }
        this.cdr.detectChanges();
      },
    });
  }

  accionSesion() {
    if (this.usuario) {
      localStorage.removeItem('usuario');
      this.usuario = null;
      this.misPublicaciones = [];
      this.mensaje = 'Sesión cerrada correctamente.';
      if (this.pestana === 'MIS_POSTS') {
        this.pestana = 'PERDIDO';
      }
      this.cargarContenido();
    } else {
      this.router.navigate(['/login']);
    }
  }

  irAPublicar() {
    if (this.usuario) {
      this.router.navigate(['/publicar']);
    } else {
      this.router.navigate(['/login']);
    }
  }

  editarMascota(mascota: any) {
    this.router.navigate(['/editar-mascota', mascota.id]);
  }

  marcarResuelto(mascota: any) {
    if (!this.usuario) {
      return;
    }

    this.http
      .post(`${this.urlBase}/cambiar_estatus_mascota.php`, {
        id: mascota.id,
        usuario_id: this.usuario.id,
        estatus: 'RESUELTO',
      })
      .subscribe({
        next: () => {
          this.mensaje =
            mascota.tipo === 'PERDIDO'
              ? 'Publicación marcada como encontrada (Caso Resuelto).'
              : 'Publicación marcada como adoptada (Caso Resuelto).';
          this.error = '';
          this.cargarMisPublicaciones();
        },
        error: () => {
          this.error = 'No se pudo actualizar el estado de la publicación.';
          this.cdr.detectChanges();
        },
      });
  }
}
