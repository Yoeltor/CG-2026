import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { UsuarioService } from '../../services/usuario.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, CardModule, InputTextModule, PasswordModule, ButtonModule, MessageModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  form: FormGroup;
  mensajeError = '';
  cargando = false;

  constructor(private fb: FormBuilder, private usuarioService: UsuarioService, private router: Router) {
    this.form = this.fb.group({
      identificacion: ['', [Validators.required, Validators.pattern('^[0-9]+$')]],
      contrasena: ['', Validators.required]
    });
  }

  iniciarSesion() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.cargando = true;
    this.mensajeError = '';
    const { identificacion, contrasena } = this.form.value;

    this.usuarioService.login(identificacion, contrasena).subscribe({
      next: (usuario) => {
        this.usuarioService.guardarSesion(usuario);
        this.router.navigate(['/usuarios']);
      },
      error: (err) => {
        this.cargando = false;
        if (err.status === 403) {
          this.mensajeError = 'Tu usuario está desactivado. Comunícate con el administrador.';
        } else if (err.status === 401) {
          this.mensajeError = 'Usuario o contraseña inválidos. Si no tienes cuenta, regístrate.';
        } else {
          this.mensajeError = 'No se pudo conectar con el servidor.';
        }
      }
    });
  }
}
