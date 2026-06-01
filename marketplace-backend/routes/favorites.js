const express = require('express')
const pool = require('../db')
const queries = require('../consultas')
const { verificarToken } = require('../middlewares')

const router = express.Router()

// GET /api/favorites - Obtener favoritos del usuario autenticado
router.get('/', verificarToken, async (req, res) => {
  try {
    const result = await pool.query(queries.getFavoritesByUser, [req.user.id])
    res.json(result.rows)
  } catch (error) {
    console.error('Error al obtener favoritos:', error)
    res.status(500).json({ message: 'Error interno del servidor.' })
  }
})

// POST /api/favorites - Agregar a favoritos
router.post('/', verificarToken, async (req, res) => {
  const { post_id } = req.body

  if (!post_id) {
    return res.status(400).json({ message: 'post_id es requerido.' })
  }

  try {
    // Verificar si ya es favorito
    const existe = await pool.query(queries.checkFavorite, [req.user.id, post_id])
    if (existe.rows.length > 0) {
      return res.status(409).json({ message: 'La publicación ya está en favoritos.' })
    }

    const result = await pool.query(queries.addFavorite, [req.user.id, post_id])
    res.status(201).json({ message: 'Agregado a favoritos.', favorito: result.rows[0] })
  } catch (error) {
    console.error('Error al agregar favorito:', error)
    res.status(500).json({ message: 'Error interno del servidor.' })
  }
})

// DELETE /api/favorites/:postId - Eliminar de favoritos
router.delete('/:postId', verificarToken, async (req, res) => {
  const { postId } = req.params

  try {
    const result = await pool.query(queries.removeFavorite, [req.user.id, postId])

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Favorito no encontrado.' })
    }

    res.json({ message: 'Eliminado de favoritos.' })
  } catch (error) {
    console.error('Error al eliminar favorito:', error)
    res.status(500).json({ message: 'Error interno del servidor.' })
  }
})

module.exports = router
