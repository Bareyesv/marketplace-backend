const express = require('express')
const pool = require('../db')
const queries = require('../consultas')
const { verificarToken } = require('../middlewares')

const router = express.Router()

// GET /api/posts - Obtener todas las publicaciones
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(queries.getAllPosts)
    res.json(result.rows)
  } catch (error) {
    console.error('Error al obtener publicaciones:', error)
    res.status(500).json({ message: 'Error interno del servidor.' })
  }
})

// GET /api/posts/my - Mis publicaciones (requiere auth)
router.get('/my', verificarToken, async (req, res) => {
  try {
    const result = await pool.query(queries.getPostsByUser, [req.user.id])
    res.json(result.rows)
  } catch (error) {
    console.error('Error al obtener mis publicaciones:', error)
    res.status(500).json({ message: 'Error interno del servidor.' })
  }
})

// GET /api/posts/:id - Obtener publicación por ID
router.get('/:id', async (req, res) => {
  const { id } = req.params

  try {
    const result = await pool.query(queries.getPostById, [id])
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Publicación no encontrada.' })
    }
    res.json(result.rows[0])
  } catch (error) {
    console.error('Error al obtener publicación:', error)
    res.status(500).json({ message: 'Error interno del servidor.' })
  }
})

// POST /api/posts - Crear publicación (requiere auth)
router.post('/', verificarToken, async (req, res) => {
  const { titulo, descripcion, precio, imagen_url, category_id } = req.body

  if (!titulo || !descripcion || !precio) {
    return res.status(400).json({ message: 'Título, descripción y precio son requeridos.' })
  }

  try {
    const result = await pool.query(queries.createPost, [
      titulo,
      descripcion,
      precio,
      imagen_url || null,
      category_id || null,
      req.user.id,
    ])
    res.status(201).json(result.rows[0])
  } catch (error) {
    console.error('Error al crear publicación:', error)
    res.status(500).json({ message: 'Error interno del servidor.' })
  }
})

// PUT /api/posts/:id - Actualizar publicación (requiere auth + ser el dueño)
router.put('/:id', verificarToken, async (req, res) => {
  const { id } = req.params
  const { titulo, descripcion, precio, imagen_url, category_id } = req.body

  if (!titulo || !descripcion || !precio) {
    return res.status(400).json({ message: 'Título, descripción y precio son requeridos.' })
  }

  try {
    const result = await pool.query(queries.updatePost, [
      titulo,
      descripcion,
      precio,
      imagen_url || null,
      category_id || null,
      id,
      req.user.id,
    ])

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Publicación no encontrada o no tienes permiso para editarla.' })
    }

    res.json(result.rows[0])
  } catch (error) {
    console.error('Error al actualizar publicación:', error)
    res.status(500).json({ message: 'Error interno del servidor.' })
  }
})

// DELETE /api/posts/:id - Eliminar publicación (requiere auth + ser el dueño)
router.delete('/:id', verificarToken, async (req, res) => {
  const { id } = req.params

  try {
    const result = await pool.query(queries.deletePost, [id, req.user.id])

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Publicación no encontrada o no tienes permiso para eliminarla.' })
    }

    res.json({ message: 'Publicación eliminada exitosamente.' })
  } catch (error) {
    console.error('Error al eliminar publicación:', error)
    res.status(500).json({ message: 'Error interno del servidor.' })
  }
})

module.exports = router
