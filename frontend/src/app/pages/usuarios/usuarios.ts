import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { ConfirmationService, MessageService } from 'primeng/api';
import { UsuarioService } from '../../services/usuario.service';
import { Usuario } from '../../models/usuario.model';

@Component({
  selector: 'app-usuarios',
  imports: [
    ReactiveFormsModule, TableModule, ButtonModule, DialogModule, InputTextModule, PasswordModule,
    SelectModule, TagModule, ToastModule, ConfirmDialogModule, TooltipModule, IconFieldModule, InputIconModule
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.css',
})
export class Usuarios implements OnInit {
  usuarios: Usuario[] = [];
  sesion: Usuario | null = null;
  cargos = ['Doctor', 'Especialista', 'Administrativo'];

  mostrarDialogo = false;
  idEditando: number | null = null;
  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private usuarioService: UsuarioService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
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
      contrasena: ['']
    });
  }

  ngOnInit() {
    // si no hay sesion se devuelve al login
    this.sesion = this.usuarioService.obtenerSesion();
    if (!this.sesion) {
      this.router.navigate(['/login']);
      return;
    }
    this.cargarUsuarios();
  }

  cargarUsuarios() {
    this.usuarioService.listar().subscribe({
      next: (data) => (this.usuarios = data),
      error: () => this.mostrarError('No se pudieron cargar los usuarios')
    });
  }

  invalido(campo: string): boolean {
    const control = this.form.get(campo);
    return !!control && control.touched && control.invalid;
  }

  nuevo() {
    this.idEditando = null;
    this.form.reset();
    this.form.get('contrasena')?.setValidators([Validators.required, Validators.minLength(4)]);
    this.form.get('contrasena')?.updateValueAndValidity();
    this.mostrarDialogo = true;
  }

  editar(usuario: Usuario) {
    this.idEditando = usuario.id!;
    this.form.reset();
    this.form.patchValue({ ...usuario, contrasena: '' });
    // al editar la contraseña es opcional
    this.form.get('contrasena')?.setValidators([Validators.minLength(4)]);
    this.form.get('contrasena')?.updateValueAndValidity();
    this.mostrarDialogo = true;
  }

  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const datos: Usuario = this.form.value;

    if (this.idEditando) {
      this.usuarioService.actualizar(this.idEditando, datos).subscribe({
        next: () => this.despuesDeGuardar('Usuario actualizado'),
        error: (err) => this.mostrarError(err.error?.detail)
      });
    } else {
      this.usuarioService.crear(datos).subscribe({
        next: () => this.despuesDeGuardar('Usuario creado'),
        error: (err) => this.mostrarError(err.error?.detail)
      });
    }
  }

  despuesDeGuardar(mensaje: string) {
    this.mostrarDialogo = false;
    this.messageService.add({ severity: 'success', summary: 'Listo', detail: mensaje });
    this.cargarUsuarios();
  }

  cambiarEstado(usuario: Usuario) {
    this.usuarioService.cambiarEstado(usuario.id!).subscribe({
      next: (actualizado) => {
        this.messageService.add({
          severity: actualizado.estado === 'Activado' ? 'success' : 'warn',
          summary: 'Estado actualizado',
          detail: `${actualizado.nombre} ahora está ${actualizado.estado}`
        });
        this.cargarUsuarios();
      },
      error: () => this.mostrarError('No se pudo cambiar el estado')
    });
  }

  eliminar(usuario: Usuario) {
    this.confirmationService.confirm({
      header: 'Eliminar usuario',
      message: `¿Seguro que quieres eliminar a ${usuario.nombre} ${usuario.apellido}?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-text',
      accept: () => {
        this.usuarioService.eliminar(usuario.id!).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Listo', detail: 'Usuario eliminado' });
            this.cargarUsuarios();
          },
          error: () => this.mostrarError('No se pudo eliminar el usuario')
        });
      }
    });
  }

  esMiUsuario(usuario: Usuario): boolean {
    return usuario.id === this.sesion?.id;
  }

  cerrarSesion() {
    this.usuarioService.cerrarSesion();
    this.router.navigate(['/login']);
  }

  mostrarError(detalle: any) {
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: typeof detalle === 'string' ? detalle : 'Ocurrió un error, revisa los datos'
    });
  }
}
