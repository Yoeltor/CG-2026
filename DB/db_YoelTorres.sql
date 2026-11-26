-- Examen 2 - Computacion Grafica
-- Base de datos: db_YoelTorres

DROP DATABASE IF EXISTS db_YoelTorres;
CREATE DATABASE db_YoelTorres;
USE db_YoelTorres;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  identificacion VARCHAR(20) NOT NULL UNIQUE,
  nombre VARCHAR(80) NOT NULL,
  apellido VARCHAR(80) NOT NULL,
  email VARCHAR(120) NOT NULL,
  cargo ENUM('Doctor', 'Especialista', 'Administrativo') NOT NULL,
  telefono VARCHAR(15),
  nombre_usuario VARCHAR(50) NOT NULL UNIQUE,
  contrasena VARCHAR(255) NOT NULL,
  estado ENUM('Activado', 'Desactivado') NOT NULL DEFAULT 'Activado'
);

-- Usuario de prueba
-- identificacion: 1000000000  contrasena: admin123 (guardada encriptada con sha256)
INSERT INTO usuarios (identificacion, nombre, apellido, email, cargo, telefono, nombre_usuario, contrasena, estado)
VALUES ('1000000000', 'Admin', 'Hospital', 'admin@hospital.com', 'Administrativo', '3000000000', 'admin',
        '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', 'Activado');
