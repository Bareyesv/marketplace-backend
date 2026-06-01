const express = require('express')
const pool = require('../db')
const queries = require('../consultas')

const router = express.Router()

// GET /api/categories - Obtener todas las categorías
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(queries.getAllCategories)
    res.json(result.rows)
  } catch (error) {
    console.error('Error al obtener categorías:', error)
    res.status(500).json({ message: 'Error interno del servidor.' })
  }
})

module.exports = router
