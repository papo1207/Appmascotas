import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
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
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonItem,
    IonInput,
    IonButton,
    IonText,
    IonSpinner,
  ],
})
export class LoginPage {
  modo: string = 'login';
  miFormularioLogin: FormGroup;
  miFormularioRegistro: FormGroup;
  cargando: boolean = false;
  mensaje: string = '';
  error: string = '';

  urlBase: string = 'https://api-mascotas-5d5k.onrender.com';

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {
    this.miFormularioLogin = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
    });

    this.miFormularioRegistro = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3), Validators.pattern(/^[a-zA-ZÀ-ÿ\s]+$/)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.pattern(/^(?=.*[A-Z])(?=.*[0-9]).{8,}$/)]],
    });
  }

  cambiarModo(event: any) {
    this.modo = event.detail.value;
    this.mensaje = '';
    this.error = '';
  }

  campoInvalido(formulario: FormGroup, campo: string): boolean {
    const control = formulario.get(campo);
    return !!(control && control.invalid && control.touched);
  }

  iniciarSesion() {
    if (this.miFormularioLogin.invalid) {
      this.miFormularioLogin.markAllAsTouched();
      this.error = 'Por favor, completa tu correo y contraseña.';
      return;
    }

    this.cargando = true;
    this.mensaje = '';
    this.error = '';

    this.http.post(`${this.urlBase}/login.php`, this.miFormularioLogin.value).subscribe({
      next: (data: any) => {
        this.cargando = false;
        if (data.success && data.usuario) {
          localStorage.setItem('usuario', JSON.stringify(data.usuario));
          if (data.usuario.rol === 'ADMIN') {
            this.router.navigate(['/admin']);
          } else {
            this.router.navigate(['/home']);
          }
        } else {
          this.error = data.message || 'No se pudo iniciar sesión.';
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.cargando = false;
        this.error = err.error?.message || 'Error al conectar con el servidor.';
        this.cdr.detectChanges();
      },
    });
  }

  registrarse() {
    if (this.miFormularioRegistro.invalid) {
      this.miFormularioRegistro.markAllAsTouched();
      this.error = 'Por favor, completa todos los campos correctamente.';
      return;
    }

    this.cargando = true;
    this.mensaje = '';
    this.error = '';

    this.http.post(`${this.urlBase}/registrar.php`, this.miFormularioRegistro.value).subscribe({
      next: (data: any) => {
        this.cargando = false;
        if (data.success) {
          this.mensaje = 'Cuenta creada correctamente. Ahora puedes iniciar sesión.';
          this.miFormularioRegistro.reset();
          this.modo = 'login';
        } else {
          this.error = data.message || 'No se pudo completar el registro.';
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.cargando = false;
        this.error = err.error?.message || 'Error al registrar el usuario.';
        this.cdr.detectChanges();
      },
    });
  }
}
