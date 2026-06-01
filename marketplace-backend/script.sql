-- Marketplace Database Schema
-- Ejecutar en PostgreSQL

-- Crear base de datos (ejecutar como superusuario)
-- CREATE DATABASE marketplace;

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de categorías
CREATE TABLE IF NOT EXISTS categorias (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL
);

-- Tabla de publicaciones (posts)
CREATE TABLE IF NOT EXISTS publicaciones (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(200) NOT NULL,
  descripcion TEXT NOT NULL,
  precio INTEGER NOT NULL,
  imagen_url VARCHAR(500),
  category_id INTEGER REFERENCES categorias(id) ON DELETE SET NULL,
  user_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de favoritos
CREATE TABLE IF NOT EXISTS favoritos (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
  post_id INTEGER REFERENCES publicaciones(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, post_id)
);

-- Datos semilla: categorías
INSERT INTO categorias (nombre) VALUES
  ('Fotografía'),
  ('Hogar & Diseño'),
  ('Tecnología'),
  ('Deportes'),
  ('Libros'),
  ('Música'),
  ('Accesorios')
ON CONFLICT DO NOTHING;

-- Datos semilla: publicaciones de demo (requiere al menos 1 usuario creado antes)
-- Crear usuario demo primero y luego insertar publicaciones.
