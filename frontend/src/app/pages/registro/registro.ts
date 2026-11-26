import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { SelectModule } from 'primeng/select';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { UsuarioService } from '../../services/usuario.service';

@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, RouterLink, CardModule, InputTextModule, PasswordModule, SelectModule, ButtonModule, ToastModule],
  providers: [MessageService],
  templateUrl: './registro.html',
  styleUrl: './registro.css',
})
export class Registro {
  form: FormGroup;
  cargando = false;
  cargos = ['Doctor', 'Especialista', 'Administrativo'];

  constructor(
    private fb: FormBuilder,
    private usuarioService: UsuarioService,
    private messageService: MessageService,
    private router: Router
  ) {
    this.form = this.fb.group({
      identificacion: ['', [Validators.required, Validators.pattern('^[0-9]+$')]],
      nombre: ['', Validators.required],
      apellido: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      cargo: [null, Validators.required],
      telefono: ['', Validators.pattern('^[0-9]*$')],
      nombre_usuario: ['', [Validators.required, Validators.minLength(3)]],
      contrasena: ['', [Validators.required, Validators.minLength(4)]]
    });
  }

  invalido(campo: string): boolean {
    const control = this.form.get(campo);
    return !!control && control.touched && control.invalid;
  }

  registrar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.cargando = true;
    this.usuarioService.crear(this.form.value).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Registro exitoso', detail: 'Ya puedes iniciar sesión' });
        setTimeout(() => this.router.navigate(['/login']), 1500);
      },
      error: (err) => {
        this.cargando = false;
        const detalle = err.error?.detail;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: typeof detalle === 'string' ? detalle : 'Revisa los datos del formulario'
        });
      }
    });
  }
}
