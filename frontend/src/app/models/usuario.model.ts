export interface Usuario {
  id?: number;
  identificacion: string;
  nombre: string;
  apellido: string;
  email: string;
  cargo: string;
  telefono: string;
  nombre_usuario: string;
  contrasena?: string;
  estado?: string;
}
