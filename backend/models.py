from sqlalchemy import Column, Integer, String, Enum
from database import Base


class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    identificacion = Column(String(20), unique=True, nullable=False)
    nombre = Column(String(80), nullable=False)
    apellido = Column(String(80), nullable=False)
    email = Column(String(120), nullable=False)
    cargo = Column(Enum("Doctor", "Especialista", "Administrativo"), nullable=False)
    telefono = Column(String(15))
    nombre_usuario = Column(String(50), unique=True, nullable=False)
    contrasena = Column(String(255), nullable=False)
    estado = Column(Enum("Activado", "Desactivado"), nullable=False, default="Activado")
