const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const pool = require('../db')
const queries = require('../consultas')
const secretKey = require('../secretKey')
const { verificarToken } = require('../middlewares')

const router = express.Router()

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { nombre, email, password } = req.body

  if (!nombre || !email || !password) {
    return res.status(400).json({ message: 'Nombre, email y contraseña son requeridos.' })
  }

  try {
    // Verificar si el email ya existe
    const existente = await pool.query(queries.getUserByEmail, [email])
    if (existente.rows.length > 0) {
      return res.status(409).json({ message: 'El email ya está registrado.' })
    }

    // Hashear la contraseña
    const hashedPassword = await bcrypt.hash(password, 10)

    // Crear el usuario
    const result = await pool.query(queries.createUser, [nombre, email, hashedPassword])
    const usuario = result.rows[0]

    res.status(201).json({
      message: 'Usuario registrado exitosamente.',
      user: usuario,
    })
  } catch (error) {
    console.error('Error en registro:', error)
    res.status(500).json({ message: 'Error interno del servidor.' })
  }
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ message: 'Email y contraseña son requeridos.' })
  }

  try {
    const result = await pool.query(queries.getUserByEmail, [email])
    const usuario = result.rows[0]

    if (!usuario) {
      return res.status(401).json({ message: 'Credenciales inválidas.' })
    }

    const passwordValida = await bcrypt.compare(password, usuario.password)
    if (!passwordValida) {
      return res.status(401).json({ message: 'Credenciales inválidas.' })
    }

    // Generar JWT
    const token = jwt.sign(
      { id: usuario.id, email: usuario.email, nombre: usuario.nombre },
      secretKey,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    )

    res.json({
      message: 'Inicio de sesión exitoso.',
      token,
      user: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
      },
    })
  } catch (error) {
    console.error('Error en login:', error)
    res.status(500).json({ message: 'Error interno del servidor.' })
  }
})

// GET /api/users/me - Obtener perfil del usuario autenticado
router.get('/me', verificarToken, async (req, res) => {
  try {
    const result = await pool.query(queries.getUserById, [req.user.id])
    const usuario = result.rows[0]

    if (!usuario) {
      return res.status(404).json({ message: 'Usuario no encontrado.' })
    }

    res.json({ user: usuario })
  } catch (error) {
    console.error('Error al obtener perfil:', error)
    res.status(500).json({ message: 'Error interno del servidor.' })
  }
})

module.exports = router
