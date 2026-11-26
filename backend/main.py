import hashlib

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

import models
import schemas
from database import get_db

app = FastAPI(title="API Hospital - Gestion de usuarios")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def encriptar(contrasena: str) -> str:
    return hashlib.sha256(contrasena.encode()).hexdigest()


def validar_duplicados(db: Session, usuario, id_actual: int = None):
    existe = db.query(models.Usuario).filter(models.Usuario.identificacion == usuario.identificacion).first()
    if existe and existe.id != id_actual:
        raise HTTPException(status_code=400, detail="Ya existe un usuario con esa identificación")

    existe = db.query(models.Usuario).filter(models.Usuario.nombre_usuario == usuario.nombre_usuario).first()
    if existe and existe.id != id_actual:
        raise HTTPException(status_code=400, detail="El nombre de usuario ya está en uso")


# ---------------- LOGIN ----------------

@app.post("/login", response_model=schemas.UsuarioResponse)
def login(datos: schemas.LoginRequest, db: Session = Depends(get_db)):
    usuario = db.query(models.Usuario).filter(models.Usuario.identificacion == datos.identificacion).first()

    if not usuario or usuario.contrasena != encriptar(datos.contrasena):
        raise HTTPException(status_code=401, detail="Usuario o contraseña inválidos")

    if usuario.estado == "Desactivado":
        raise HTTPException(status_code=403, detail="El usuario está desactivado")

    return usuario


# ---------------- CRUD USUARIOS ----------------

@app.get("/usuarios", response_model=list[schemas.UsuarioResponse])
def listar_usuarios(db: Session = Depends(get_db)):
    return db.query(models.Usuario).order_by(models.Usuario.id).all()


@app.get("/usuarios/{id}", response_model=schemas.UsuarioResponse)
def obtener_usuario(id: int, db: Session = Depends(get_db)):
    usuario = db.query(models.Usuario).filter(models.Usuario.id == id).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return usuario


@app.post("/usuarios", response_model=schemas.UsuarioResponse, status_code=201)
def crear_usuario(datos: schemas.UsuarioCreate, db: Session = Depends(get_db)):
    validar_duplicados(db, datos)

    nuevo = models.Usuario(**datos.model_dump())
    nuevo.contrasena = encriptar(datos.contrasena)
    nuevo.estado = "Activado"

    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)
    return nuevo


@app.put("/usuarios/{id}", response_model=schemas.UsuarioResponse)
def actualizar_usuario(id: int, datos: schemas.UsuarioUpdate, db: Session = Depends(get_db)):
    usuario = db.query(models.Usuario).filter(models.Usuario.id == id).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    validar_duplicados(db, datos, id)

    for campo, valor in datos.model_dump(exclude={"contrasena"}).items():
        setattr(usuario, campo, valor)

    if datos.contrasena:
        usuario.contrasena = encriptar(datos.contrasena)

    db.commit()
    db.refresh(usuario)
    return usuario


@app.patch("/usuarios/{id}/estado", response_model=schemas.UsuarioResponse)
def cambiar_estado(id: int, db: Session = Depends(get_db)):
    usuario = db.query(models.Usuario).filter(models.Usuario.id == id).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    usuario.estado = "Desactivado" if usuario.estado == "Activado" else "Activado"
    db.commit()
    db.refresh(usuario)
    return usuario


@app.delete("/usuarios/{id}", status_code=204)
def eliminar_usuario(id: int, db: Session = Depends(get_db)):
    usuario = db.query(models.Usuario).filter(models.Usuario.id == id).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    db.delete(usuario)
    db.commit()
