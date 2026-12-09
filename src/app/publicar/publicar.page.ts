import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonText,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

@Component({
  selector: 'app-publicar',
  templateUrl: './publicar.page.html',
  styleUrls: ['./publicar.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonItem,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonTextarea,
    IonButton,
    IonText,
    IonSpinner,
  ],
})
export class PublicarPage implements OnInit {
  miFormulario: FormGroup;
  usuario: any = null;
  esEdicion: boolean = false;
  idMascota: any = null;
  archivoImagen: File | null = null;
  vistaPrevia: string = '';
  imagenActual: string = '';
  cargando: boolean = false;
  mensaje: string = '';
  error: string = '';

  urlBase: string = 'https://api-mascotas-5d5k.onrender.com';

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private ruta: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.miFormulario = this.fb.group({
      id: [''],
      tipo: ['PERDIDO', [Validators.required]],
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      especie: ['Perro', [Validators.required]],
      tamano: ['Mediano', [Validators.required]],
      ubicacion: ['', [Validators.required, Validators.minLength(3)]],
      fecha: [this.obtenerFechaActual(), [Validators.required]],
      descripcion: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(500)]],
    });
  }

  ngOnInit() {
    const datosUsuario = localStorage.getItem('usuario');
    if (!datosUsuario) {
      this.router.navigate(['/login']);
      return;
    }
    this.usuario = JSON.parse(datosUsuario);

    this.ruta.params.subscribe((params) => {
      if (params['id']) {
        this.esEdicion = true;
        this.idMascota = params['id'];
        this.cargarMascota(this.idMascota);
      }
    });
  }

  obtenerFechaActual(): string {
    const ahora = new Date();
    ahora.setMinutes(ahora.getMinutes() - ahora.getTimezoneOffset());
    return ahora.toISOString().slice(0, 16);
  }

  cargarMascota(id: any) {
    this.cargando = true;
    this.http.get<any>(`${this.urlBase}/buscar_mascota.php?id=${id}`).subscribe({
      next: (data) => {
        this.cargando = false;
        if (data.success && data.mascota) {
          const m = data.mascota;
          const fechaFormato = m.fecha ? m.fecha.replace(' ', 'T').slice(0, 16) : this.obtenerFechaActual();

          this.miFormulario.patchValue({
            id: m.id,
            tipo: m.tipo,
            nombre: m.nombre,
            especie: m.especie,
            tamano: m.tamano,
            ubicacion: m.ubicacion,
            fecha: fechaFormato,
            descripcion: m.descripcion,
          });

          if (m.imagen) {
            this.imagenActual = `${this.urlBase}/${m.imagen}`;
          }
        } else {
          this.error = 'No se encontró la publicación.';
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.cargando = false;
        this.error = 'Error al cargar los datos de la publicación.';
        this.cdr.detectChanges();
      },
    });
  }

  cambiarTipo(event: any) {
    this.miFormulario.patchValue({ tipo: event.detail.value });
  }

  seleccionarFoto(event: any) {
    const archivo = event.target.files[0];
    if (archivo) {
      this.archivoImagen = archivo;
      const reader = new FileReader();
      reader.onload = () => {
        this.vistaPrevia = reader.result as string;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(archivo);
    }
  }

  campoInvalido(campo: string): boolean {
    const control = this.miFormulario.get(campo);
    return !!(control && control.invalid && control.touched);
  }

  guardar() {
    if (this.miFormulario.invalid) {
      this.miFormulario.markAllAsTouched();
      this.error = 'Por favor, completa todos los campos correctamente.';
      return;
    }

    this.cargando = true;
    this.mensaje = '';
    this.error = '';

    const formData = new FormData();
    formData.append('usuario_id', String(this.usuario.id));
    formData.append('tipo', this.miFormulario.value.tipo);
    formData.append('nombre', this.miFormulario.value.nombre);
    formData.append('especie', this.miFormulario.value.especie);
    formData.append('tamano', this.miFormulario.value.tamano);
    formData.append('ubicacion', this.miFormulario.value.ubicacion);
    formData.append('fecha', this.miFormulario.value.fecha);
    formData.append('descripcion', this.miFormulario.value.descripcion);

    if (this.archivoImagen) {
      formData.append('imagen', this.archivoImagen);
    }

    let url = `${this.urlBase}/crear_mascota.php`;
    if (this.esEdicion) {
      formData.append('id', String(this.idMascota));
      url = `${this.urlBase}/editar_mascota.php`;
    }

    this.http.post<any>(url, formData).subscribe({
      next: (data) => {
        this.cargando = false;
        if (data.success) {
          this.mensaje = data.message || 'Publicación guardada correctamente.';
          this.router.navigate(['/home']);
        } else {
          this.error = data.message || 'No se pudo guardar la publicación.';
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.cargando = false;
        this.error = err.error?.message || 'Error al guardar la publicación.';
        this.cdr.detectChanges();
      },
    });
  }
}
