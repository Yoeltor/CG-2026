from typing import Literal, Optional
from pydantic import BaseModel, EmailStr, Field


class LoginRequest(BaseModel):
    identificacion: str
    contrasena: str


class UsuarioBase(BaseModel):
    identificacion: str = Field(pattern=r"^[0-9]+$")
    nombre: str = Field(min_length=1)
    apellido: str = Field(min_length=1)
    email: EmailStr
    cargo: Literal["Doctor", "Especialista", "Administrativo"]
    telefono: Optional[str] = Field(default=None, pattern=r"^[0-9]*$")
    nombre_usuario: str = Field(min_length=3)


class UsuarioCreate(UsuarioBase):
    contrasena: str = Field(min_length=4)


class UsuarioUpdate(UsuarioBase):
    # si viene vacia se deja la contraseña que ya tenia
    contrasena: Optional[str] = None


class UsuarioResponse(UsuarioBase):
    id: int
    estado: str

    class Config:
        from_attributes = True
